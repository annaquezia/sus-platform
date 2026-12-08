import { StudyStatus } from "@/domain/enums/study-status.enum";

/**
 * Pure domain entity for a usability study.
 *
 * Holds the lifecycle rules of FR-01 and FR-02: only drafts can be edited or
 * published, only open studies accept responses and can be closed.
 */
export class Study {
  constructor(
    public readonly id: string,
    public readonly researcherId: string,
    public readonly title: string,
    public readonly systemName: string,
    public readonly description: string,
    public readonly status: StudyStatus,
    public readonly publicSlug: string | null,
    public readonly publishedAt: Date | null,
    public readonly closedAt: Date | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
    /** Number of accepted responses, filled in by the repository. */
    public readonly responseCount: number = 0,
  ) {}

  isOwnedBy(researcherId: string): boolean {
    return this.researcherId === researcherId;
  }

  canBeEdited(): boolean {
    return this.status === StudyStatus.DRAFT;
  }

  canBePublished(): boolean {
    return this.status === StudyStatus.DRAFT;
  }

  canBeClosed(): boolean {
    return this.status === StudyStatus.OPEN;
  }

  isAcceptingResponses(): boolean {
    return this.status === StudyStatus.OPEN;
  }

  /** A study has a participant page from the moment it is published. */
  isPublished(): boolean {
    return this.status !== StudyStatus.DRAFT;
  }
}
