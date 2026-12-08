import {
  studyDto,
  studyParamsDto,
  updateStudyDto,
} from "@/app/api/studies/dtos/study.dto";
import { ok } from "@/server/core/http/responses";
import { researcherRoute } from "@/server/core/http/routes";
import { parseBody, parseParams } from "@/server/core/http/validation";
import { entityToDto } from "@/server/core/utils/dto-utils";
import { getStudiesModule } from "@/server/modules/studies/studies.module";

type Context = RouteContext<"/api/studies/[studyId]">;

/** GET /api/studies/:studyId — one study of the signed-in researcher. */
export const GET = researcherRoute<Context>(
  async (_request, { params, researcher }) => {
    const { studyId } = parseParams(await params, studyParamsDto);
    const study = await getStudiesModule().getStudy.execute({
      studyId,
      researcherId: researcher.id,
    });

    return ok(entityToDto(study, studyDto));
  },
);

/** PATCH /api/studies/:studyId — edits a draft. */
export const PATCH = researcherRoute<Context>(
  async (request, { params, researcher }) => {
    const { studyId } = parseParams(await params, studyParamsDto);
    const dto = await parseBody(request, updateStudyDto);
    const study = await getStudiesModule().updateStudy.execute({
      ...dto,
      studyId,
      researcherId: researcher.id,
    });

    return ok(entityToDto(study, studyDto));
  },
);
