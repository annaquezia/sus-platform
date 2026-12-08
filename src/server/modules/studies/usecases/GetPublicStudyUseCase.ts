import type { Study } from "@/domain/entities/study.entity";
import { NotFoundError } from "@/server/core/errors/app-error";
import type { IStudiesRepository } from "@/server/modules/studies/ports/i-studies.repository";

export interface GetPublicStudyInput {
  publicSlug: string;
}

/**
 * FR-03: loads the study behind a participant link. Drafts have no public
 * page; closed studies still resolve so the page can explain what happened.
 */
export class GetPublicStudyUseCase {
  constructor(private readonly studies: IStudiesRepository) {}

  async execute(input: GetPublicStudyInput): Promise<Study> {
    const study = await this.studies.findByPublicSlug(input.publicSlug);

    if (!study?.isPublished()) {
      throw new NotFoundError("Estudo não encontrado.");
    }
    return study;
  }
}
