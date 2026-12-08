import type { Study } from "@/domain/entities/study.entity";

export interface CreateStudyPersistInput {
  researcherId: string;
  title: string;
  systemName: string;
  description: string;
}

export interface UpdateStudyPersistInput {
  title?: string;
  systemName?: string;
  description?: string;
}

export interface IStudiesRepository {
  /** Creates the study as a draft. */
  create(input: CreateStudyPersistInput): Promise<Study>;
  /** Newest first. */
  findAllByResearcher(researcherId: string): Promise<Study[]>;
  findById(id: string): Promise<Study | null>;
  findByPublicSlug(publicSlug: string): Promise<Study | null>;

  /*
   * The three writes below only apply while the study is still in the status
   * the transition starts from, and return `null` when it no longer is. That
   * keeps concurrent requests from applying the same transition twice.
   */

  /** Edits a study that is still a draft. */
  updateDraft(
    id: string,
    changes: UpdateStudyPersistInput,
  ): Promise<Study | null>;
  /** DRAFT -> OPEN. */
  publish(
    id: string,
    publicSlug: string,
    publishedAt: Date,
  ): Promise<Study | null>;
  /** OPEN -> CLOSED. */
  close(id: string, closedAt: Date): Promise<Study | null>;
}
