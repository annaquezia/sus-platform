import {
  createStudyDto,
  type StudyListDto,
  studyDto,
} from "@/app/api/studies/dtos/study.dto";
import { created, ok } from "@/server/core/http/responses";
import { researcherRoute } from "@/server/core/http/routes";
import { parseBody } from "@/server/core/http/validation";
import { entitiesToDtos, entityToDto } from "@/server/core/utils/dto-utils";
import { getStudiesModule } from "@/server/modules/studies/studies.module";

/** GET /api/studies — studies of the signed-in researcher, newest first. */
export const GET = researcherRoute(async (_request, { researcher }) => {
  const studies = await getStudiesModule().listStudies.execute({
    researcherId: researcher.id,
  });

  return ok<StudyListDto>({
    data: entitiesToDtos(studies, studyDto),
    total: studies.length,
  });
});

/** POST /api/studies — saves a new study as a draft. */
export const POST = researcherRoute(async (request, { researcher }) => {
  const dto = await parseBody(request, createStudyDto);
  const study = await getStudiesModule().createStudy.execute({
    ...dto,
    researcherId: researcher.id,
  });

  return created(entityToDto(study, studyDto));
});
