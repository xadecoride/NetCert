package usecase

import (
	"context"
	"encoding/hex"
	"testing"
	"time"

	"github.com/netcert/backend/internal/domain"
	"github.com/netcert/backend/internal/pkg/token"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

// fakeTokenRepo — in-memory двойник TokenRepository.
type fakeTokenRepo struct {
	byVerifier map[string]*domain.AuthToken
	touched    []string
}

func newFakeTokenRepo() *fakeTokenRepo {
	return &fakeTokenRepo{byVerifier: map[string]*domain.AuthToken{}}
}

func (f *fakeTokenRepo) Create(_ context.Context, rec *domain.AuthToken) error {
	f.byVerifier[rec.TokenVerifier] = rec
	return nil
}

func (f *fakeTokenRepo) FindByVerifier(_ context.Context, verifierHex string) (*domain.AuthToken, error) {
	if rec, ok := f.byVerifier[verifierHex]; ok {
		if rec.RevokedAt != nil {
			return nil, nil
		}
		return rec, nil
	}
	return nil, nil
}

func (f *fakeTokenRepo) TouchLastUsed(_ context.Context, userID string) error {
	f.touched = append(f.touched, userID)
	return nil
}

type fakeLimiter struct{ allowed bool }

func (l fakeLimiter) AllowTokenIssue(context.Context) (bool, error) { return l.allowed, nil }

func TestCreateTokenStoresOnlyVerifier(t *testing.T) {
	repo := newFakeTokenRepo()
	uc := NewAuthUseCase(repo, fakeLimiter{allowed: true})

	resp, err := uc.CreateToken(context.Background())
	require.NoError(t, err)
	assert.Len(t, resp.Token, token.TokenLength)
	assert.Len(t, resp.UserID, 64)

	// В «БД» не должно быть самого токена — только его верификатор.
	require.Len(t, repo.byVerifier, 1)
	for verifier := range repo.byVerifier {
		assert.NotEqual(t, resp.Token, verifier)
		raw, err := hex.DecodeString(verifier)
		require.NoError(t, err)
		key, err := token.Parse(resp.Token)
		require.NoError(t, err)
		assert.NotEqual(t, key, raw)
	}
}

func TestVerifyAcceptsIssuedAndRejectsOthers(t *testing.T) {
	repo := newFakeTokenRepo()
	uc := NewAuthUseCase(repo, fakeLimiter{allowed: true})

	resp, err := uc.CreateToken(context.Background())
	require.NoError(t, err)

	userID, err := uc.Verify(context.Background(), resp.Token)
	require.NoError(t, err)
	assert.Equal(t, resp.UserID, userID)

	other, _, err := token.Issue()
	require.NoError(t, err)
	_, err = uc.Verify(context.Background(), other)
	assert.ErrorIs(t, err, ErrUnauthorized)

	_, err = uc.Verify(context.Background(), "not-a-token")
	assert.ErrorIs(t, err, ErrUnauthorized)

	_, err = uc.Verify(context.Background(), resp.Token+"=")
	assert.ErrorIs(t, err, ErrUnauthorized)
}

func TestVerifyRejectsRevoked(t *testing.T) {
	repo := newFakeTokenRepo()
	uc := NewAuthUseCase(repo, fakeLimiter{allowed: true})
	resp, err := uc.CreateToken(context.Background())
	require.NoError(t, err)
	now := time.Now()
	for _, rec := range repo.byVerifier {
		rec.RevokedAt = &now
	}
	_, err = uc.Verify(context.Background(), resp.Token)
	assert.ErrorIs(t, err, ErrUnauthorized)
}

func TestCreateTokenRateLimited(t *testing.T) {
	uc := NewAuthUseCase(newFakeTokenRepo(), fakeLimiter{allowed: false})
	_, err := uc.CreateToken(context.Background())
	assert.ErrorIs(t, err, ErrRateLimited)
}
