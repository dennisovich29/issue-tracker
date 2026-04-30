"use client";

import { usePathname } from "next/navigation";

const AUTH_ROUTES = new Set(["/login", "/register"]);

export default function HideOnAuthRoutes({ children }) {
  const pathname = usePathname();

  if (AUTH_ROUTES.has(pathname)) {
    return null;
  }

  return children;
}
