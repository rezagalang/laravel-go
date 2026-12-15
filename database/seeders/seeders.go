package seeders

import (
	"context"

	laravel "go.laravel.com"
	"go.laravel.com/hash"

	"app/database/factories"
	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database, WithoutEvents: true},
}

func database(ctx context.Context) error {
	_, err := factories.User.CreateMany(ctx, 100)

	password, err := hash.Make(ctx, "password")
	if err != nil {
		return err
	}

	_, err = factories.User.Create(ctx, func(user *models.User) {
		user.Name = "Admin"
		user.Email = "rezageminicli1@gmail.com"
		user.Password = password
	})

	return err
}
