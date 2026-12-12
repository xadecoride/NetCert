// Package ratelimit — ограничение выпуска токенов на Redis-счётчике.
package ratelimit

import (
	"context"
	"log/slog"
	"time"

	"github.com/redis/go-redis/v9"
)

// RedisLimiterLimiter считает выпуски токенов в Redis: не более Limit за Window.
// При недоступности Redis — fail-open (self-hosted, одна инстанция): отказ
// в выпуске токена из-за сбоя кэша хуже, чем окно возможностей.
type RedisLimiter struct {
	client *redis.Client
	limit  int64
	window time.Duration
	key    string
}

func NewRedisLimiter(addr, password string, db int, limit int64, window time.Duration) *RedisLimiter {
	return &RedisLimiter{
		client: redis.NewClient(&redis.Options{Addr: addr, Password: password, DB: db}),
		limit:  limit,
		window: window,
		key:    "ratelimit:auth-tokens",
	}
}

// AllowTokenIssue инкрементит счётчик окна и разрешает выпуск в пределах лимита.
func (l *RedisLimiter) AllowTokenIssue(ctx context.Context) (bool, error) {
	ctx, cancel := context.WithTimeout(ctx, 2*time.Second)
	defer cancel()

	count, err := l.client.Incr(ctx, l.key).Result()
	if err != nil {
		slog.Warn("rate limiter unavailable, failing open", slog.String("error", err.Error()))
		return true, nil
	}
	if count == 1 {
		_ = l.client.Expire(ctx, l.key, l.window).Err()
	}
	return count <= l.limit, nil
}

// Allow — общий метод интерфейса usecase.TokenIssuerLimiter (алиас).
func (l *RedisLimiter) Allow(ctx context.Context) (bool, error) {
	return l.AllowTokenIssue(ctx)
}
