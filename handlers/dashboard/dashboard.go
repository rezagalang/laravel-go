package dashboard

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	list, err := model.Query[models.User]().Latest("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Dashboard", inertia.Props{
		"totalUsers":  len(list),
		"recentUsers": list[:min(len(list), 5)],
	})
}
