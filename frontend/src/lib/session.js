import "server-only";
import { cookies } from "next/headers";

/**
 * Store the access token + username in HTTP-only cookies.
 * Called after a successful login or token refresh.
 */
export async function setSession(accessToken, username) {
  const store = await cookies();
  store.set("access_token", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 15, // 15 minutes — refreshed on every API call
  });
  if (username) {
    store.set("session_username", username, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
  }
}

/**
 * Store the refresh token received from the backend.
 * We keep it in our own HTTP-only cookie so we can forward it
 * to the backend when refreshing the access token server-side.
 */
export async function setRefreshToken(value) {
  const store = await cookies();
  store.set("refresh_token", value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

/**
 * Read the current session from cookies.
 * Returns { accessToken, username } or null if not logged in.
 */
export async function getSession() {
  const store = await cookies();
  const accessToken = store.get("access_token")?.value;
  if (!accessToken) return null;
  const username = store.get("session_username")?.value ?? null;
  return { accessToken, username };
}

/**
 * Read the stored refresh token.
 */
export async function getRefreshToken() {
  const store = await cookies();
  return store.get("refresh_token")?.value ?? null;
}

/**
 * Delete all session cookies — called on logout or after refresh failure.
 */
export async function clearSession() {
  const store = await cookies();
  store.delete("access_token");
  store.delete("session_username");
  store.delete("refresh_token");
}
