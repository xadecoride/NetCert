// Package token реализует непрозрачные bearer-токены доступа (архитектура QuestLog).
//
// Токен — 32 случайных байта (crypto/rand), закодированные base64url без
// паддинга (43 символа). Сервер никогда не хранит сам токен: только
// идентификатор пользователя и верификатор, выведенные SHA-256 с доменными
// префиксами. Потеря токена = потеря доступа: восстановить его нельзя.
package token

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
)

const (
	// KeySize — длина ключа (и пользователя, и токена) в байтах: 256 бит.
	KeySize = 32
	// TokenLength — длина base64url-представления без паддинга: 43 символа.
	TokenLength = 43
)

// ErrInvalid возвращается для любого невалидного токена. Причина не раскрывается.
var ErrInvalid = errors.New("UNAUTHORIZED")

// Issue генерирует новый токен. Возвращает plaintext (один раз наружу) и ключ.
func Issue() (string, []byte, error) {
	key := make([]byte, KeySize)
	if _, err := rand.Read(key); err != nil {
		return "", nil, err
	}
	return base64.RawURLEncoding.EncodeToString(key), key, nil
}

// Parse строго декодирует токен: ровно 43 символа, base64url strict,
// ровно 32 байта, каноническая форма (re-encode == вход).
func Parse(value string) ([]byte, error) {
	if len(value) != TokenLength {
		return nil, ErrInvalid
	}
	key, err := base64.RawURLEncoding.Strict().DecodeString(value)
	if err != nil || len(key) != KeySize || base64.RawURLEncoding.EncodeToString(key) != value {
		return nil, ErrInvalid
	}
	return key, nil
}

func derive(prefix string, key []byte) [32]byte {
	h := sha256.New()
	h.Write([]byte(prefix))
	h.Write(key)
	var out [32]byte
	h.Sum(out[:0])
	return out
}

// UserID выводит публичный идентификатор пользователя (hex SHA-256, 64 символа).
func UserID(key []byte) string {
	id := derive("NetCert/user-id/v1", key)
	return hex.EncodeToString(id[:])
}

// Verifier выводит верификатор токена, который хранится в БД вместо токена.
func Verifier(key []byte) [32]byte {
	return derive("NetCert/token-v1", key)
}

// VerifierHex — hex-представление верификатора для хранения в TEXT-колонке.
func VerifierHex(key []byte) string {
	v := Verifier(key)
	return hex.EncodeToString(v[:])
}
