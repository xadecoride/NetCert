package http

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/netcert/backend/internal/domain"
	"github.com/netcert/backend/internal/middleware"
	"github.com/netcert/backend/internal/pkg/token"
	"github.com/netcert/backend/internal/usecase"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

type fakeTokenRepo struct{ byVerifier map[string]*domain.AuthToken }

func newFakeTokenRepo() *fakeTokenRepo {
	return &fakeTokenRepo{byVerifier: map[string]*domain.AuthToken{}}
}
func (f *fakeTokenRepo) Create(_ context.Context, rec *domain.AuthToken) error {
	f.byVerifier[rec.TokenVerifier] = rec
	return nil
}
func (f *fakeTokenRepo) FindByVerifier(_ context.Context, v string) (*domain.AuthToken, error) {
	if rec, ok := f.byVerifier[v]; ok && rec.RevokedAt == nil {
		return rec, nil
	}
	return nil, nil
}
func (f *fakeTokenRepo) TouchLastUsed(context.Context, string) error { return nil }

type limiterStub struct{ allowed bool }

func (l limiterStub) AllowTokenIssue(context.Context) (bool, error) { return l.allowed, nil }

func TestCreateTokenHandler(t *testing.T) {
	repo := newFakeTokenRepo()
	uc := usecase.NewAuthUseCase(repo, limiterStub{allowed: true})
	h := NewAuthHandler(uc)

	req := httptest.NewRequest(http.MethodPost, "/api/v1/auth/tokens", nil)
	w := httptest.NewRecorder()
	h.CreateToken(w, req)

	assert.Equal(t, http.StatusCreated, w.Code)
	var resp domain.TokenResponse
	require.NoError(t, json.NewDecoder(w.Body).Decode(&resp))
	assert.Len(t, resp.Token, token.TokenLength)
	assert.Len(t, resp.UserID, 64)
	// Токен не должен попасть в «БД» (ключи хранилища — только верификаторы).
	for verifier := range repo.byVerifier {
		assert.NotEqual(t, resp.Token, verifier)
	}
}

func TestCreateTokenHandlerRateLimited(t *testing.T) {
	uc := usecase.NewAuthUseCase(newFakeTokenRepo(), limiterStub{allowed: false})
	h := NewAuthHandler(uc)
	req := httptest.NewRequest(http.MethodPost, "/api/v1/auth/tokens", nil)
	w := httptest.NewRecorder()
	h.CreateToken(w, req)
	assert.Equal(t, http.StatusTooManyRequests, w.Code)
}

func TestMeHandlerReturnsContextUserID(t *testing.T) {
	repo := newFakeTokenRepo()
	uc := usecase.NewAuthUseCase(repo, limiterStub{allowed: true})
	h := NewAuthHandler(uc)

	req := httptest.NewRequest(http.MethodGet, "/api/v1/auth/me", nil)
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserIDKey, "abc123"))
	w := httptest.NewRecorder()
	h.Me(w, req)

	assert.Equal(t, http.StatusOK, w.Code)
	assert.Contains(t, w.Body.String(), "abc123")
}
