import "server-only";
import { redirect } from "next/navigation";
import {
  getSession,
  setSession,
  getRefreshToken,
  clearSession,
} from "./session";

const BASE_URL = process.env.API_URL ?? "http://localhost:8000";

/**
 * Server-side fetch wrapper.
 * - Attaches Authorization: Bearer <access_token> automatically.
 * - On 401: silently refreshes the access token via the refresh cookie,
 *   then retries the original request once.
 * - On refresh failure: clears session and redirects to /login.
 */
export async function apiFetch(path, options = {}) {
  const session = await getSession();

  const buildHeaders = (token) => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  });

  let res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: buildHeaders(session?.accessToken),
    cache: "no-store",
  });

  if (res.status !== 401) return res;

  // — 401: attempt silent token refresh —
  const refreshToken = await getRefreshToken();
  if (!refreshToken) {
    await clearSession();
    redirect("/login");
  }

  const refreshRes = await fetch(`${BASE_URL}/api/v1/auth/refresh`, {
    method: "POST",
    headers: { Cookie: `refresh_token=${refreshToken}` },
    cache: "no-store",
  });

  if (!refreshRes.ok) {
    await clearSession();
    redirect("/login");
  }

  const { access_token } = await refreshRes.json();
  await setSession(access_token, session?.username);

  // Retry original request with new token
  return fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: buildHeaders(access_token),
    cache: "no-store",
  });
}
