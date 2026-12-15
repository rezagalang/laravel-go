package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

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

	route.Get("/dashboard", dashboard.Show).Name("dashboard").Middleware(auth.Authenticate{})

	route.Get("/users", users.Index).Name("users.index").Middleware(auth.Authenticate{})
	route.Get("/users/create", users.Create).Name("users.create").Middleware(auth.Authenticate{})
	route.Post("/users", users.Store).Name("users.store").Middleware(auth.Authenticate{})
	route.Get("/users/{user}/edit", users.Edit).Name("users.edit").Middleware(auth.Authenticate{})
	route.Put("/users/{user}", users.Update).Name("users.update").Middleware(auth.Authenticate{})
	route.Delete("/users/{user}", users.Destroy).Name("users.destroy").Middleware(auth.Authenticate{})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
