import { registerDto, researcherDto } from "@/app/api/auth/dtos/auth.dto";
import { created } from "@/server/core/http/responses";
import { publicRoute } from "@/server/core/http/routes";
import { parseBody } from "@/server/core/http/validation";
import { entityToDto } from "@/server/core/utils/dto-utils";
import { getAuthModule } from "@/server/modules/auth/auth.module";

/** POST /api/auth/register — creates a researcher account. */
export const POST = publicRoute(async (request) => {
  const dto = await parseBody(request, registerDto);
  const researcher = await getAuthModule().register.execute(dto);

  return created(entityToDto(researcher, researcherDto));
});
