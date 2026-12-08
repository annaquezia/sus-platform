import {
  publicStudyDto,
  publicStudyParamsDto,
} from "@/app/api/public/studies/[slug]/dtos/public-study.dto";
import { ok } from "@/server/core/http/responses";
import { publicRoute } from "@/server/core/http/routes";
import { parsePublicParams } from "@/server/core/http/validation";
import { entityToDto } from "@/server/core/utils/dto-utils";
import { getStudiesModule } from "@/server/modules/studies/studies.module";

/**
 * GET /api/public/studies/:slug — presentation of a published study, for the
 * participant page. No authentication.
 */
export const GET = publicRoute<RouteContext<"/api/public/studies/[slug]">>(
  async (_request, { params }) => {
    const { slug } = parsePublicParams(
      await params,
      publicStudyParamsDto,
      "Estudo não encontrado.",
    );
    const study = await getStudiesModule().getPublicStudy.execute({
      publicSlug: slug,
    });

    return ok(entityToDto(study, publicStudyDto));
  },
);
