import type { LoginRequest, RegisterRequest, Researcher } from "@/types/auth";
import { apiCommand, apiRequest } from "./request";

/** POST /api/auth/register */
export function register(data: RegisterRequest): Promise<Researcher> {
  return apiRequest<Researcher>("/auth/register", {
    method: "POST",
    body: data,
  });
}

/** POST /api/auth/login — the response also sets the session cookie. */
export function login(data: LoginRequest): Promise<Researcher> {
  return apiRequest<Researcher>("/auth/login", { method: "POST", body: data });
}

/** POST /api/auth/logout */
export function logout(): Promise<void> {
  return apiCommand("/auth/logout", { method: "POST" });
}

/** GET /api/auth/me — rejects with a 401 `ApiRequestError` when signed out. */
export function getMe(): Promise<Researcher> {
  return apiRequest<Researcher>("/auth/me");
}
