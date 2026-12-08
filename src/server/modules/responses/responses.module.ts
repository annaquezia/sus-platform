import "server-only";
import { getDatabase } from "@/server/core/database/client";
import { RandomCodeGenerator } from "@/server/core/security/random-code-generator";
import { lazy } from "@/server/core/utils/lazy";
import { DrizzleResponsesRepository } from "@/server/modules/responses/repositories/drizzle-responses.repository";
import { GetStudyResultsUseCase } from "@/server/modules/responses/usecases/GetStudyResultsUseCase";
import { ListStudyResponsesUseCase } from "@/server/modules/responses/usecases/ListStudyResponsesUseCase";
import { SubmitResponseUseCase } from "@/server/modules/responses/usecases/SubmitResponseUseCase";
import { DrizzleStudiesRepository } from "@/server/modules/studies/repositories/drizzle-studies.repository";

/** Composition root of the responses module. */
export const getResponsesModule = lazy(() => {
  const database = getDatabase();
  const studies = new DrizzleStudiesRepository(database);
  const responses = new DrizzleResponsesRepository(database);
  const codes = new RandomCodeGenerator();

  return {
    submitResponse: new SubmitResponseUseCase(studies, responses, codes),
    listStudyResponses: new ListStudyResponsesUseCase(studies, responses),
    getStudyResults: new GetStudyResultsUseCase(studies, responses),
  };
});
