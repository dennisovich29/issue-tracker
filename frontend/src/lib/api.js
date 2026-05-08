import "server-only";
import { redirect } from "next/navigation";
import { getSession } from "./session";

const BASE_URL = process.env.API_URL ?? "http://localhost:8000";

/**
 * Server-side fetch wrapper.
 * - Attaches Authorization: Bearer <access_token> automatically.
 * - Token refresh is handled transparently by middleware before the page
 *   renders, so a 401 here means the session is genuinely invalid.
 * - On 401: redirects to /login.
 */
export async function apiFetch(path, options = {}) {
  const session = await getSession();

  const headers = {
    "Content-Type": "application/json",
    ...(session?.accessToken
      ? { Authorization: `Bearer ${session.accessToken}` }
      : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (res.status === 401) {
    redirect("/login");
  }

  return res;
}
