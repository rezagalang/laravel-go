package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/authz"
	"app/models"
	"app/tests"
)

func TestGuestsAreRedirectedToLoginFromProtectedPages(t *testing.T) {
	client := tests.New(t)

	for _, path := range []string{"/dashboard", "/users", "/users/create"} {
		client.Get(path).AssertRedirect("/login")
	}
	client.Get("/").AssertOK().AssertInertia("Welcome")
	client.Get("/login").AssertOK().AssertInertia("Auth/Login")
}

func TestCustomersCannotAccessAdminRoutes(t *testing.T) {
	client := tests.New(t)
	customer := createUser(t, client, authz.RoleCustomer)
	target := createUser(t, client, authz.RoleCustomer)
	asCustomer := client.ActingAs(&customer)

	asCustomer.Get("/dashboard").AssertForbidden()
	asCustomer.Get("/users").AssertForbidden()
	asCustomer.Get("/users/create").AssertForbidden()
	asCustomer.Post("/users", url.Values{
		"name": {"Blocked"}, "email": {"blocked@example.com"}, "password": {"password"},
	}).AssertForbidden()
	asCustomer.Get(fmt.Sprintf("/users/%d/edit", target.ID)).AssertForbidden()
	asCustomer.Put(fmt.Sprintf("/users/%d", target.ID), url.Values{
		"name": {"Blocked"}, "email": {"blocked@example.com"},
	}).AssertForbidden()
	asCustomer.Delete(fmt.Sprintf("/users/%d", target.ID)).AssertForbidden()
}

func TestAdminsCanAccessAdminPagesAndSeeRoleProps(t *testing.T) {
	client := tests.New(t)
	admin := createUser(t, client, authz.RoleAdmin)
	target := createUser(t, client, authz.RoleCustomer)
	asAdmin := client.ActingAs(&admin)

	asAdmin.Get("/dashboard").
		AssertOK().
		AssertInertia("Dashboard").
		AssertProp("auth.role", authz.RoleAdmin).
		AssertProp("auth.can.manageUsers", true)
	asAdmin.Get("/users").AssertOK().AssertInertia("Users/Index")
	asAdmin.Get("/users/create").
		AssertOK().
		AssertInertia("Users/Create").
		AssertProp("role", authz.RoleCustomer)
	asAdmin.Get(fmt.Sprintf("/users/%d/edit", target.ID)).
		AssertOK().
		AssertInertia("Users/Edit").
		AssertProp("role", authz.RoleCustomer).
		AssertProp("roleLocked", false)
	asAdmin.Get(fmt.Sprintf("/users/%d/edit", admin.ID)).
		AssertOK().
		AssertInertia("Users/Edit").
		AssertProp("role", authz.RoleAdmin).
		AssertProp("roleLocked", true)
}

func TestLoginRedirectsUsersByRole(t *testing.T) {
	client := tests.New(t)
	customer := createUser(t, client, authz.RoleCustomer)

	client.Post("/login", url.Values{"email": {customer.Email}, "password": {"password"}}).
		AssertRedirect("/").
		AssertAuthenticatedAs(&customer)

	client.Post("/logout", nil).AssertRedirect("/login")

	admin := createUser(t, client, authz.RoleAdmin)
	client.Post("/login", url.Values{"email": {admin.Email}, "password": {"password"}}).
		AssertRedirect("/dashboard").
		AssertAuthenticatedAs(&admin)
}

func TestCustomerLoginIgnoresAdminIntendedDestination(t *testing.T) {
	client := tests.New(t)
	customer := createUser(t, client, authz.RoleCustomer)

	client.Get("/dashboard").AssertRedirect("/login")
	client.Post("/login", url.Values{"email": {customer.Email}, "password": {"password"}}).
		AssertRedirect("/").
		AssertAuthenticatedAs(&customer)
}

func TestWelcomePageShowsLoggedInUserName(t *testing.T) {
	client := tests.New(t)
	customer := createUser(t, client, authz.RoleCustomer)

	client.ActingAs(&customer).
		Get("/").
		AssertOK().
		AssertInertia("Welcome").
		AssertProp("user.name", customer.Name)
}

func TestAdminLoginHonorsIntendedDestination(t *testing.T) {
	client := tests.New(t)
	admin := createUser(t, client, authz.RoleAdmin)

	client.Get("/users").AssertRedirect("/login")
	client.Post("/login", url.Values{"email": {admin.Email}, "password": {"password"}}).
		AssertRedirect("/users").
		AssertAuthenticatedAs(&admin)
}

func TestAdminsCanCreateUsersWithSelectedOrDefaultRole(t *testing.T) {
	client := tests.New(t)
	admin := createUser(t, client, authz.RoleAdmin)
	asAdmin := client.ActingAs(&admin)

	asAdmin.Post("/users", url.Values{
		"name": {"Admin Baru"}, "email": {"admin-baru@example.com"}, "password": {"password"}, "role": {authz.RoleAdmin},
	}).AssertRedirect("/users")
	createdAdmin := findUserByEmail(t, client, "admin-baru@example.com")
	assertOnlyRole(t, client, &createdAdmin, authz.RoleAdmin)

	asAdmin.Post("/users", url.Values{
		"name": {"Customer Baru"}, "email": {"customer-baru@example.com"}, "password": {"password"}, "role": {authz.RoleCustomer},
	}).AssertRedirect("/users")
	createdCustomer := findUserByEmail(t, client, "customer-baru@example.com")
	assertOnlyRole(t, client, &createdCustomer, authz.RoleCustomer)

	asAdmin.Post("/users", url.Values{
		"name": {"Default Role"}, "email": {"default-role@example.com"}, "password": {"password"},
	}).AssertRedirect("/users")
	defaulted := findUserByEmail(t, client, "default-role@example.com")
	assertOnlyRole(t, client, &defaulted, authz.RoleCustomer)

	asAdmin.Post("/users", url.Values{
		"name": {"Empty Role"}, "email": {"empty-role@example.com"}, "password": {"password"}, "role": {""},
	}).AssertRedirect("/users")
	emptyRole := findUserByEmail(t, client, "empty-role@example.com")
	assertOnlyRole(t, client, &emptyRole, authz.RoleCustomer)

	asAdmin.From("/users/create").Post("/users", url.Values{
		"name": {"Invalid Role"}, "email": {"invalid-role@example.com"}, "password": {"password"}, "role": {"Superuser"},
	}).AssertRedirect("/users/create").AssertInvalid("role")

	var count int
	count, err := model.Query[models.User]().Where("email", "=", "invalid-role@example.com").Count(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	if count != 0 {
		t.Fatalf("invalid role created %d users, want 0", count)
	}
}

func TestAdminsCanUpdateAndDeleteUsersWithRoleCleanup(t *testing.T) {
	client := tests.New(t)
	admin := createUser(t, client, authz.RoleAdmin)
	target := createUser(t, client, authz.RoleCustomer)
	asAdmin := client.ActingAs(&admin)

	asAdmin.Put(fmt.Sprintf("/users/%d", target.ID), url.Values{
		"name": {"Promoted"}, "email": {target.Email}, "role": {authz.RoleAdmin},
	}).AssertRedirect("/users")
	assertOnlyRole(t, client, &target, authz.RoleAdmin)

	asAdmin.Put(fmt.Sprintf("/users/%d", target.ID), url.Values{
		"name": {"Demoted"}, "email": {target.Email}, "role": {authz.RoleCustomer},
	}).AssertRedirect("/users")
	assertOnlyRole(t, client, &target, authz.RoleCustomer)

	asAdmin.Put(fmt.Sprintf("/users/%d", target.ID), url.Values{
		"name": {"No Role Field"}, "email": {target.Email},
	}).AssertRedirect("/users")
	assertOnlyRole(t, client, &target, authz.RoleCustomer)

	asAdmin.From(fmt.Sprintf("/users/%d/edit", target.ID)).Put(fmt.Sprintf("/users/%d", target.ID), url.Values{
		"name": {"Invalid Role"}, "email": {target.Email}, "role": {"Superuser"},
	}).AssertRedirect(fmt.Sprintf("/users/%d/edit", target.ID)).AssertInvalid("role")
	assertOnlyRole(t, client, &target, authz.RoleCustomer)

	asAdmin.Delete(fmt.Sprintf("/users/%d", target.ID)).AssertRedirect("/users")

	var count int
	count, err := model.Query[models.User]().Where("id", "=", target.ID).Count(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	if count != 0 {
		t.Fatalf("deleted user still has %d rows", count)
	}
	client.AssertDatabaseMissing("model_has_roles", db.Values{
		"model_type": model.MorphName[models.User](),
		"model_id":   fmt.Sprint(target.ID),
	})
	client.AssertDatabaseMissing("model_has_permissions", db.Values{
		"model_type": model.MorphName[models.User](),
		"model_id":   fmt.Sprint(target.ID),
	})
}

func TestAdminsCannotChangeTheirOwnRoleOrDeleteThemselves(t *testing.T) {
	client := tests.New(t)
	admin := createUser(t, client, authz.RoleAdmin)
	asAdmin := client.ActingAs(&admin)

	asAdmin.Put(fmt.Sprintf("/users/%d", admin.ID), url.Values{
		"name": {"Admin"}, "email": {admin.Email}, "role": {authz.RoleCustomer},
	}).AssertForbidden()
	assertOnlyRole(t, client, &admin, authz.RoleAdmin)

	asAdmin.From("/users").Delete(fmt.Sprintf("/users/%d", admin.ID)).AssertRedirect("/users")

	var count int
	count, err := model.Query[models.User]().Where("id", "=", admin.ID).Count(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	if count != 1 {
		t.Fatalf("self-deleted admin has %d rows, want 1", count)
	}
	assertOnlyRole(t, client, &admin, authz.RoleAdmin)
}

func TestRolesSeederAssignsExistingUsersAndIsIdempotent(t *testing.T) {
	client := tests.New(t)
	admin := createUser(t, client, "", func(user *models.User) {
		user.Name = "Admin"
		user.Email = "rezageminicli1@gmail.com"
	})
	existing := createUser(t, client, "")

	client.Seed("roles")
	assertOnlyRole(t, client, &admin, authz.RoleAdmin)
	assertOnlyRole(t, client, &existing, authz.RoleCustomer)
	client.AssertDatabaseCount("roles", 2)
	client.AssertDatabaseCount("permissions", 1)
	client.AssertDatabaseCount("role_has_permissions", 1)

	admin.Name = "Renamed Admin"
	if err := model.Update(client.Context(), &admin, db.Values{"name": admin.Name}); err != nil {
		t.Fatal(err)
	}

	client.Seed("roles")
	assertOnlyRole(t, client, &admin, authz.RoleAdmin)
	assertOnlyRole(t, client, &existing, authz.RoleCustomer)
	client.AssertDatabaseCount("roles", 2)
	client.AssertDatabaseCount("permissions", 1)
	client.AssertDatabaseCount("role_has_permissions", 1)
	client.AssertDatabaseCount("users", 2)
	client.AssertDatabaseCount("model_has_roles", 2)
}

func TestAllSeedersAreIdempotent(t *testing.T) {
	client := tests.New(t)

	client.Seed()
	client.AssertDatabaseCount("users", 101)
	client.AssertDatabaseCount("roles", 2)
	client.AssertDatabaseCount("permissions", 1)
	client.AssertDatabaseCount("role_has_permissions", 1)
	client.AssertDatabaseCount("model_has_roles", 101)

	admin := findUserByEmail(t, client, "rezageminicli1@gmail.com")
	assertOnlyRole(t, client, &admin, authz.RoleAdmin)

	client.Seed()
	client.AssertDatabaseCount("users", 101)
	client.AssertDatabaseCount("roles", 2)
	client.AssertDatabaseCount("permissions", 1)
	client.AssertDatabaseCount("role_has_permissions", 1)
	client.AssertDatabaseCount("model_has_roles", 101)
}
