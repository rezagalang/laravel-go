package bootstrap

import (
	permission "github.com/spatie/laravel-permission-go"
	laravel "go.laravel.com"
	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/db"
	"go.laravel.com/db/postgres"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/authz"
	"app/commands"
	"app/database/migrations"
	"app/database/schema"
	"app/database/seeders"
	"app/jobs"
	"app/listeners"
	"app/models"
	"app/resources"
	"app/routes"
	"app/services"
)

func Options() laravel.Options {
	return laravel.Options{
		Packages: []laravel.Package{permission.New()},
		Routes: laravel.Routes{
			Web:      routes.Web,
			API:      routes.API,
			Channels: routes.Channels,
			Health:   "/up",
		},
		Middleware: func(m *laravel.Middleware, cfg *config.Config) {
			m.Web.Append(auth.Session[models.User]{})

			m.Web.Append(inertia.Middleware{
				Share:     share,
				ErrorPage: "Error",
			})
		},
		Views: resources.Views,

		Drivers:    []db.Driver{postgres.Driver},
		Migrations: migrations.All,
		Schema:     schema.Dumps,
		Seeders:    seeders.All,

		Commands:  commands.All,
		Schedule:  commands.Schedule,
		Listeners: listeners.All,
		Jobs:      jobs.All,

		Services: laravel.BuildServices(services.New),
	}
}

func share(r *web.Request) (inertia.Props, error) {
	props := inertia.Props{
		"name":                 config.From(r).App.Name,
		"status":               r.Session().Get("status"),
		"user":                 models.CurrentUser(r),
		"auth.role":            "",
		"auth.can.manageUsers": false,
	}

	user := models.CurrentUser(r)
	if user == nil {
		return props, nil
	}

	role, err := authz.PrimaryRole(r, user)
	if err != nil {
		return nil, err
	}

	canManageUsers, err := authz.CanManageUsers(r, user)
	if err != nil {
		return nil, err
	}

	props["auth.role"] = role
	props["auth.can.manageUsers"] = canManageUsers

	return props, nil
}
