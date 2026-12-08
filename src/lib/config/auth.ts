/**
 * Auth constants shared by the proxy, the API and the client.
 * Keep this file free of imports so it can be loaded from any runtime.
 */

/** HttpOnly cookie that carries the researcher session token. */
export const SESSION_COOKIE = "session_token";

/** Where a researcher lands after signing in. */
export const RESEARCHER_HOME = "/studies";

export const LOGIN_PATH = "/login";

/** Pages that only make sense while signed out. */
export const AUTH_PATHS = [LOGIN_PATH, "/register"] as const;
