package feature_test

import (
	"net/url"
	"testing"

	"go.laravel.com/laraveltest"

	"app/authz"
	"app/tests"
)

func TestUsersCanLogOut(t *testing.T) {
	client := tests.New(t)
	user := createUser(t, client, authz.RoleAdmin)
	credentials := url.Values{"email": {user.Email}, "password": {"password"}}

	client.Post("/login", credentials).
		AssertRedirect("/dashboard").
		AssertAuthenticatedAs(&user)

	client.Post("/logout", nil).
		AssertRedirect("/login").
		AssertGuest().
		AssertInertia("Auth/Login").
		AssertSessionMissing("_auth.web.id")

	// Logging out again as a guest is safe.
	client.Post("/logout", nil).
		AssertRedirect("/login").
		AssertGuest()
}

func TestLoggingOutInvalidatesTheOldSession(t *testing.T) {
	client := tests.New(t)
	user := createUser(t, client, authz.RoleAdmin)
	credentials := url.Values{"email": {user.Email}, "password": {"password"}}

	client.Post("/login", credentials).
		AssertRedirect("/dashboard").
		AssertAuthenticatedAs(&user)

	cookieName := laraveltest.Config().Session.Cookie
	oldSession := client.Get("/dashboard").AssertOK().Cookie(cookieName)
	if oldSession == nil {
		t.Fatal("the dashboard did not set a session cookie")
	}

	loggedOut := client.WithoutRedirects().Post("/logout", nil).
		AssertFound().
		AssertRedirect("/login").
		AssertGuest().
		AssertSessionMissing("_auth.web.id")

	newSession := loggedOut.Cookie(cookieName)
	if newSession == nil || newSession.Value == oldSession.Value {
		t.Error("want logout to assign a new session cookie")
	}

	client.Get("/dashboard").AssertRedirect("/login")
	client.Get("/users").AssertRedirect("/login")

	// Replaying the old session ID must not restore the login.
	stale := client.WithCookie(cookieName, oldSession.Value)
	stale.Get("/dashboard").AssertRedirect("/login")
	stale.Get("/users").AssertRedirect("/login")
}

func TestGuestsCannotLogOut(t *testing.T) {
	client := tests.New(t)

	client.Post("/logout", nil).
		AssertRedirect("/login").
		AssertGuest()

	client.PostJSON("/logout", nil).
		AssertUnauthorized()

	client.Get("/login").AssertOK().AssertInertia("Auth/Login")
}

func TestUsersCanLogInAgainAfterLoggingOut(t *testing.T) {
	client := tests.New(t)
	user := createUser(t, client, authz.RoleAdmin)
	credentials := url.Values{"email": {user.Email}, "password": {"password"}}

	client.Post("/login", credentials).
		AssertRedirect("/dashboard").
		AssertAuthenticatedAs(&user)

	client.Post("/logout", nil).
		AssertRedirect("/login").
		AssertGuest()

	client.Post("/login", credentials).
		AssertRedirect("/dashboard").
		AssertAuthenticatedAs(&user)

	client.Get("/dashboard").AssertOK()
}

func TestLogoutKeepsCSRFProtection(t *testing.T) {
	client := tests.New(t)
	user := createUser(t, client, authz.RoleAdmin)
	credentials := url.Values{"email": {user.Email}, "password": {"password"}}

	client.Post("/login", credentials).AssertAuthenticatedAs(&user)

	client.WithHeader("Sec-Fetch-Site", "cross-site").Post("/logout", nil).AssertForbidden()
	client.Get("/dashboard").AssertOK()
}
