import type {
  CreateStudyRequest,
  Study,
  StudyList,
  UpdateStudyRequest,
} from "@/types/studies";
import { apiRequest } from "./request";

function studyPath(studyId: string): string {
  return `/studies/${encodeURIComponent(studyId)}`;
}

/** GET /api/studies */
export function listStudies(): Promise<StudyList> {
  return apiRequest<StudyList>("/studies");
}

/** GET /api/studies/:studyId */
export function getStudy(studyId: string): Promise<Study> {
  return apiRequest<Study>(studyPath(studyId));
}

/** POST /api/studies — creates a draft. */
export function createStudy(data: CreateStudyRequest): Promise<Study> {
  return apiRequest<Study>("/studies", { method: "POST", body: data });
}

/** PATCH /api/studies/:studyId — only drafts can be edited. */
export function updateStudy(
  studyId: string,
  data: UpdateStudyRequest,
): Promise<Study> {
  return apiRequest<Study>(studyPath(studyId), { method: "PATCH", body: data });
}

/** POST /api/studies/:studyId/publish */
export function publishStudy(studyId: string): Promise<Study> {
  return apiRequest<Study>(`${studyPath(studyId)}/publish`, { method: "POST" });
}

/** POST /api/studies/:studyId/close */
export function closeStudy(studyId: string): Promise<Study> {
  return apiRequest<Study>(`${studyPath(studyId)}/close`, { method: "POST" });
}
