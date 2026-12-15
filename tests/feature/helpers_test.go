package feature_test

import (
	"slices"
	"testing"

	"go.laravel.com/laraveltest"
	"go.laravel.com/model"

	"app/authz"
	"app/database/factories"
	"app/models"
)

func createUser(t *testing.T, client *laraveltest.Client, role string, customize ...func(*models.User)) models.User {
	t.Helper()

	user := client.Create(factories.User, customize...)
	if role == "" {
		return user
	}

	if err := authz.SyncRole(client.Context(), &user, role); err != nil {
		t.Fatalf("assign role %q: %v", role, err)
	}

	return user
}

func findUserByEmail(t *testing.T, client *laraveltest.Client, email string) models.User {
	t.Helper()

	user, err := model.Query[models.User]().Where("email", "=", email).First(client.Context())
	if err != nil {
		t.Fatalf("find user %q: %v", email, err)
	}

	return user
}

func roleNames(t *testing.T, client *laraveltest.Client, user *models.User) []string {
	t.Helper()

	names, err := authz.RoleNames(client.Context(), user)
	if err != nil {
		t.Fatalf("load roles for user %d: %v", user.ID, err)
	}

	return names
}

func assertOnlyRole(t *testing.T, client *laraveltest.Client, user *models.User, role string) {
	t.Helper()

	names := roleNames(t, client, user)
	if !slices.Contains(names, role) || len(names) != 1 {
		t.Fatalf("user %d has roles %v, want only %q", user.ID, names, role)
	}
}
