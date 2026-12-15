package routes

import (
	"net/http"

	permission "github.com/spatie/laravel-permission-go"
	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/authz"
	"app/handlers/dashboard"
	"app/handlers/sessions"
	"app/handlers/users"
	"app/handlers/welcome"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", welcome.Show)

	route.Get("/login", sessions.Create).Name("login")
	route.Post("/login", sessions.Store)
	route.Post("/logout", sessions.Destroy).Name("logout").Middleware(auth.Authenticate{})

	gate := authz.Gate()
	manageUsers := []web.Middleware{
		auth.Authenticate{},
		gate.Permissions(permission.Name(authz.PermissionManageUsers)),
	}

	route.Get("/dashboard", dashboard.Show).Name("dashboard").
		Middleware(auth.Authenticate{}, gate.Roles(permission.Name(authz.RoleAdmin)))

	route.Get("/users", users.Index).Name("users.index").Middleware(manageUsers...)
	route.Get("/users/create", users.Create).Name("users.create").Middleware(manageUsers...)
	route.Post("/users", users.Store).Name("users.store").Middleware(manageUsers...)
	route.Get("/users/{user}/edit", users.Edit).Name("users.edit").Middleware(manageUsers...)
	route.Put("/users/{user}", users.Update).Name("users.update").Middleware(manageUsers...)
	route.Delete("/users/{user}", users.Destroy).Name("users.destroy").Middleware(manageUsers...)

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
