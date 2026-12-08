import type { Researcher } from "@/domain/entities/researcher.entity";
import { UnauthorizedError } from "@/server/core/errors/app-error";
import { toErrorResponse } from "@/server/core/http/error-response";
import type { RouteHandler } from "@/server/core/http/route-handler";
import {
  clearSessionCookie,
  readSessionToken,
} from "@/server/core/http/session-cookie";
import { getAuthModule } from "@/server/modules/auth/auth.module";

/** What `withAuth` adds to the handler context. */
export interface AuthContext {
  /** The signed-in researcher, already checked against the database. */
  researcher: Researcher;
}

/**
 * Route middleware that only lets signed-in researchers through.
 *
 * This is the real authorization check: the proxy (`src/proxy.ts`) merely
 * looks at the cookie's presence, while here the session is validated against
 * the database on every request. A cookie the server rejected is expired in
 * the response, so the browser stops sending it.
 */
export function withAuth<TContext extends object>(
  handler: RouteHandler<TContext & AuthContext>,
): RouteHandler<TContext> {
  return async (request, context) => {
    const token = readSessionToken(request);
    const researcher = token
      ? await getAuthModule().validateSession.execute({ token })
      : null;

    if (!researcher) {
      const response = toErrorResponse(
        new UnauthorizedError(
          "Sessão inválida ou expirada. Faça login novamente.",
        ),
        request,
      );
      if (token) {
        clearSessionCookie(response);
      }
      return response;
    }

    return handler(request, { ...context, researcher });
  };
}
