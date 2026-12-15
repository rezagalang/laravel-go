package users

import (
	"context"
	"net/http"

	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/authz"
	"app/models"
)

type NewUser struct {
	Name     string  `json:"name"`
	Email    string  `json:"email"`
	Password string  `json:"password"`
	Role     *string `json:"role"`
}

func (f *NewUser) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(100), model.Unique[models.User]()),
		rule.Field(&f.Password, rule.Required, rule.Min(8), rule.Max(72)),
		rule.Field(&f.Role, rule.In(authz.Roles...)),
	)
}

type EditUser struct {
	Name     string  `json:"name"`
	Email    string  `json:"email"`
	Password *string `json:"password"`
	Role     *string `json:"role"`
}

func (f *EditUser) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(100)),
		rule.Field(&f.Password, rule.Min(8), rule.Max(72)),
		rule.Field(&f.Role, rule.In(authz.Roles...)),
	)
}

func Index(r *web.Request) *web.Response {
	list, err := model.Query[models.User]().Latest("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Users/Index", inertia.Props{"users": list})
}

func Create(r *web.Request) *web.Response {
	return inertia.Render("Users/Create", inertia.Props{
		"roles": authz.Roles,
		"role":  authz.RoleCustomer,
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[NewUser]()
	if err != nil {
		return web.Fail(err)
	}

	role := authz.RoleCustomer
	if form.Role != nil && *form.Role != "" {
		role = *form.Role
	}

	hashed, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	user := models.User{Name: form.Name, Email: form.Email, Password: hashed}
	err = db.Transaction(r, func(ctx context.Context) error {
		if err := model.Create(ctx, &user); err != nil {
			return err
		}

		return authz.SyncRole(ctx, &user, role)
	})
	if err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("users.index")
}

func Edit(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	role, err := authz.PrimaryRole(r, &user)
	if err != nil {
		return web.Fail(err)
	}

	current := models.CurrentUser(r)

	return inertia.Render("Users/Edit", inertia.Props{
		"user":       user,
		"role":       role,
		"roles":      authz.Roles,
		"roleLocked": current != nil && current.ID == user.ID,
	})
}

func Update(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[EditUser]()
	if err != nil {
		return web.Fail(err)
	}

	current := models.CurrentUser(r)
	role := ""
	if form.Role != nil {
		role = *form.Role
	}

	if role != "" && current != nil && current.ID == user.ID {
		currentRole, err := authz.PrimaryRole(r, &user)
		if err != nil {
			return web.Fail(err)
		}
		if role != currentRole {
			return web.Abort(http.StatusForbidden)
		}
	}

	values := db.Values{"name": form.Name, "email": form.Email}
	if form.Password != nil {
		hashed, err := hash.Make(r, *form.Password)
		if err != nil {
			return web.Fail(err)
		}
		values["password"] = hashed
	}

	err = db.Transaction(r, func(ctx context.Context) error {
		if err := model.Update(ctx, &user, values); err != nil {
			return err
		}

		if role == "" || current != nil && current.ID == user.ID {
			return nil
		}

		return authz.SyncRole(ctx, &user, role)
	})
	if err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("users.index")
}

func Destroy(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	if current := models.CurrentUser(r); current != nil && current.ID == user.ID {
		return web.Back()
	}

	err = db.Transaction(r, func(ctx context.Context) error {
		if err := authz.ClearGrants(ctx, &user); err != nil {
			return err
		}

		return model.Delete(ctx, &user)
	})
	if err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("users.index")
}
