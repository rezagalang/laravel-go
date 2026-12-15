package dashboard

import (
	"go.laravel.com/date"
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

	weekAgo := date.Now(r).AddDate(0, 0, -7)
	verified, recent := 0, 0
	for _, user := range list {
		if user.EmailVerifiedAt != nil {
			verified++
		}
		if user.CreatedAt.After(weekAgo) {
			recent++
		}
	}

	return inertia.Render("Dashboard", inertia.Props{
		"totalUsers":    len(list),
		"verifiedUsers": verified,
		"newUsers":      recent,
		"recentUsers":   list[:min(len(list), 5)],
	})
}
