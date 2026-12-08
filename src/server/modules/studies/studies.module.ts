import "server-only";
import { getDatabase } from "@/server/core/database/client";
import { RandomCodeGenerator } from "@/server/core/security/random-code-generator";
import { lazy } from "@/server/core/utils/lazy";
import { DrizzleStudiesRepository } from "@/server/modules/studies/repositories/drizzle-studies.repository";
import { CloseStudyUseCase } from "@/server/modules/studies/usecases/CloseStudyUseCase";
import { CreateStudyUseCase } from "@/server/modules/studies/usecases/CreateStudyUseCase";
import { GetPublicStudyUseCase } from "@/server/modules/studies/usecases/GetPublicStudyUseCase";
import { GetStudyUseCase } from "@/server/modules/studies/usecases/GetStudyUseCase";
import { ListStudiesUseCase } from "@/server/modules/studies/usecases/ListStudiesUseCase";
import { PublishStudyUseCase } from "@/server/modules/studies/usecases/PublishStudyUseCase";
import { UpdateStudyUseCase } from "@/server/modules/studies/usecases/UpdateStudyUseCase";

/** Composition root of the studies module. */
export const getStudiesModule = lazy(() => {
  const studies = new DrizzleStudiesRepository(getDatabase());
  const codes = new RandomCodeGenerator();

  return {
    createStudy: new CreateStudyUseCase(studies),
    listStudies: new ListStudiesUseCase(studies),
    getStudy: new GetStudyUseCase(studies),
    updateStudy: new UpdateStudyUseCase(studies),
    publishStudy: new PublishStudyUseCase(studies, codes),
    closeStudy: new CloseStudyUseCase(studies),
    getPublicStudy: new GetPublicStudyUseCase(studies),
  };
});
