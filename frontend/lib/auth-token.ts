// Единственное место хранения токена доступа — localStorage.
// Токен не кладётся в cookies и не попадает в SSR/HTML.

export const TOKEN_KEY = "netcert_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token.trim());
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}
