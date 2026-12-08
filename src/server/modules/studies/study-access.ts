import type { Study } from "@/domain/entities/study.entity";
import { NotFoundError } from "@/server/core/errors/app-error";
import type { IStudiesRepository } from "@/server/modules/studies/ports/i-studies.repository";

/**
 * Loads a study on behalf of a researcher. A study that belongs to someone
 * else is reported exactly like a missing one, so ids cannot be probed.
 */
export async function findOwnedStudyOrThrow(
  studies: IStudiesRepository,
  studyId: string,
  researcherId: string,
): Promise<Study> {
  const study = await studies.findById(studyId);

  if (!study?.isOwnedBy(researcherId)) {
    throw new NotFoundError("Estudo não encontrado.");
  }
  return study;
}
