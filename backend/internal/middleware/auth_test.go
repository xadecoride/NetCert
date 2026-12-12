package middleware

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/netcert/backend/internal/pkg/token"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

type stubVerifier struct{ accept map[string]string }

func (s stubVerifier) Verify(_ context.Context, raw string) (string, error) {
	if id, ok := s.accept[raw]; ok {
		return id, nil
	}
	return "", errors.New("UNAUTHORIZED")
}

func TestAuthenticateStrictBearer(t *testing.T) {
	plain, key, err := token.Issue()
	require.NoError(t, err)
	userID := token.UserID(key)
	mw := NewAuthMiddleware(stubVerifier{accept: map[string]string{plain: userID}})
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		assert.Equal(t, userID, GetUserID(r.Context()))
		w.WriteHeader(http.StatusOK)
	})

	cases := []struct {
		name    string
		headers []string
		want    int
	}{
		{"no header", nil, http.StatusUnauthorized},
		{"valid", []string{"Bearer " + plain}, http.StatusOK},
		{"lowercase scheme", []string{"bearer " + plain}, http.StatusOK},
		{"duplicate header", []string{"Bearer " + plain, "Bearer " + plain}, http.StatusUnauthorized},
		{"double space", []string{"Bearer  " + plain}, http.StatusUnauthorized},
		{"wrong scheme", []string{"Token " + plain}, http.StatusUnauthorized},
		{"garbage token", []string{"Bearer not-a-token"}, http.StatusUnauthorized},
		{"padded token", []string{"Bearer " + plain + "="}, http.StatusUnauthorized},
		{"short token", []string{"Bearer " + plain[:42]}, http.StatusUnauthorized},
		{"unknown token", []string{"Bearer " + mustOtherToken(t, plain)}, http.StatusUnauthorized},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, "/api/v1/exams/x", nil)
			for _, h := range tc.headers {
				req.Header.Add("Authorization", h)
			}
			w := httptest.NewRecorder()
			mw.Authenticate(next).ServeHTTP(w, req)
			assert.Equal(t, tc.want, w.Code)
			if tc.want == http.StatusUnauthorized {
				assert.JSONEq(t, `{"error":"UNAUTHORIZED"}`, w.Body.String())
			}
		})
	}
}

func TestAuthenticateIgnoresQueryToken(t *testing.T) {
	plain, _, err := token.Issue()
	require.NoError(t, err)
	mw := NewAuthMiddleware(stubVerifier{accept: map[string]string{plain: "u1"}})
	next := http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusOK) })
	req := httptest.NewRequest(http.MethodGet, "/api/v1/exams/x?token="+plain, nil)
	w := httptest.NewRecorder()
	mw.Authenticate(next).ServeHTTP(w, req)
	assert.Equal(t, http.StatusUnauthorized, w.Code)
}

func mustOtherToken(t *testing.T, notEqual string) string {
	t.Helper()
	for {
		p, _, err := token.Issue()
		require.NoError(t, err)
		if p != notEqual {
			return p
		}
	}
}
