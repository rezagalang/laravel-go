package seeders

import (
	"context"

	permission "github.com/spatie/laravel-permission-go"
	laravel "go.laravel.com"
	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/model"

	"app/authz"
	"app/database/factories"
	"app/models"
)

const adminEmail = "rezageminicli1@gmail.com"

var All = []laravel.Seeder{
	{Name: "database", Run: database, WithoutEvents: true},
	{Name: "roles", Run: roles},
}

func database(ctx context.Context) error {
	count, err := model.Query[models.User]().Count(ctx)
	if err != nil {
		return err
	}

	if count == 0 {
		if _, err := factories.User.CreateMany(ctx, 100); err != nil {
			return err
		}
	}

	password, err := hash.Make(ctx, "password")
	if err != nil {
		return err
	}

	_, _, err = model.FirstOrCreate[models.User](ctx,
		db.Values{"email": adminEmail},
		db.Values{"name": "Admin", "password": password},
	)

	return err
}

func roles(ctx context.Context) error {
	return db.Transaction(ctx, func(ctx context.Context) error {
		registrar := permission.From(ctx)

		if _, err := registrar.FindOrCreatePermission(ctx, authz.PermissionManageUsers, authz.Guard); err != nil {
			return err
		}

		admin, err := registrar.FindOrCreateRole(ctx, authz.RoleAdmin, authz.Guard)
		if err != nil {
			return err
		}

		if _, err := registrar.FindOrCreateRole(ctx, authz.RoleCustomer, authz.Guard); err != nil {
			return err
		}

		if err := registrar.GivePermissionToRole(ctx,
			permission.FromModel(admin),
			authz.Guard,
			permission.Name(authz.PermissionManageUsers),
		); err != nil {
			return err
		}

		users, err := model.Query[models.User]().Get(ctx)
		if err != nil {
			return err
		}

		for i := range users {
			user := &users[i]

			if user.Email == adminEmail {
				if err := authz.SyncRole(ctx, user, authz.RoleAdmin); err != nil {
					return err
				}
				continue
			}

			roleNames, err := authz.RoleNames(ctx, user)
			if err != nil {
				return err
			}
			if len(roleNames) > 0 {
				continue
			}

			if err := authz.SyncRole(ctx, user, authz.RoleCustomer); err != nil {
				return err
			}
		}

		return nil
	})
}
