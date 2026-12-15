package authz

import (
	"context"
	"fmt"
	"slices"
	"strconv"

	permission "github.com/spatie/laravel-permission-go"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

const (
	Guard                 = "web"
	RoleAdmin             = "Admin"
	RoleCustomer          = "Customer"
	PermissionManageUsers = "manage users"
)

var Roles = []string{RoleAdmin, RoleCustomer}

func ValidRole(role string) bool {
	return slices.Contains(Roles, role)
}

func Gate() permission.Authorization[permission.Role, permission.Permission] {
	return permission.Authorize(func(r *web.Request) (*permission.Subject, error) {
		user := models.CurrentUser(r)
		if user == nil {
			return nil, nil
		}

		return subject(user), nil
	})
}

func subject(user *models.User) *permission.Subject {
	return &permission.Subject{
		Type:  model.MorphName[models.User](),
		ID:    strconv.FormatInt(user.ID, 10),
		Guard: Guard,
	}
}

func grants(ctx context.Context, user *models.User) (*permission.User[permission.Role, permission.Permission], error) {
	if user == nil {
		return nil, fmt.Errorf("authz: a user is required")
	}

	return permission.For(ctx, user, Guard)
}

func SyncRole(ctx context.Context, user *models.User, role string) error {
	if !ValidRole(role) {
		return fmt.Errorf("authz: invalid role %q", role)
	}

	grants, err := grants(ctx, user)
	if err != nil {
		return err
	}

	return grants.SyncRoles(ctx, permission.Name(role))
}

func ClearGrants(ctx context.Context, user *models.User) error {
	grants, err := grants(ctx, user)
	if err != nil {
		return err
	}

	if err := grants.SyncRoles(ctx); err != nil {
		return err
	}

	return grants.SyncPermissions(ctx)
}

func RoleNames(ctx context.Context, user *models.User) ([]string, error) {
	grants, err := grants(ctx, user)
	if err != nil {
		return nil, err
	}

	return grants.RoleNames(ctx)
}

func PrimaryRole(ctx context.Context, user *models.User) (string, error) {
	names, err := RoleNames(ctx, user)
	if err != nil {
		return "", err
	}

	for _, preferred := range Roles {
		if slices.Contains(names, preferred) {
			return preferred, nil
		}
	}

	if len(names) > 0 {
		return names[0], nil
	}

	return "", nil
}

func HasRole(ctx context.Context, user *models.User, role string) (bool, error) {
	grants, err := grants(ctx, user)
	if err != nil {
		return false, err
	}

	return grants.HasRole(ctx, permission.Name(role))
}

func CanManageUsers(ctx context.Context, user *models.User) (bool, error) {
	grants, err := grants(ctx, user)
	if err != nil {
		return false, err
	}

	return grants.Can(ctx, permission.Name(PermissionManageUsers))
}
