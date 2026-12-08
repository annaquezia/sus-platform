import { loginDto, researcherDto } from "@/app/api/auth/dtos/auth.dto";
import { ok } from "@/server/core/http/responses";
import { publicRoute } from "@/server/core/http/routes";
import { setSessionCookie } from "@/server/core/http/session-cookie";
import { parseBody } from "@/server/core/http/validation";
import { entityToDto } from "@/server/core/utils/dto-utils";
import { getAuthModule } from "@/server/modules/auth/auth.module";

/** POST /api/auth/login — opens a session and sets the HttpOnly cookie. */
export const POST = publicRoute(async (request) => {
  const dto = await parseBody(request, loginDto);
  const { researcher, token, expiresAt } =
    await getAuthModule().login.execute(dto);

  const response = ok(entityToDto(researcher, researcherDto));
  setSessionCookie(request, response, { token, expiresAt });
  return response;
});
