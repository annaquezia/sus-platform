import { z } from "zod";
import {
  hasNoNulCharacter,
  INVALID_CHARACTER_MESSAGE,
  isoDateTime,
} from "@/app/api/dtos/shared.dto";
import { StudyStatus } from "@/domain/enums/study-status.enum";

const title = z
  .string("Informe o título do estudo.")
  .trim()
  .min(3, "O título deve ter ao menos 3 caracteres.")
  .max(160, "O título deve ter no máximo 160 caracteres.")
  .refine(hasNoNulCharacter, INVALID_CHARACTER_MESSAGE);

const systemName = z
  .string("Informe o sistema avaliado.")
  .trim()
  .min(2, "O sistema avaliado deve ter ao menos 2 caracteres.")
  .max(160, "O sistema avaliado deve ter no máximo 160 caracteres.")
  .refine(hasNoNulCharacter, INVALID_CHARACTER_MESSAGE);

const description = z
  .string("Informe a descrição do estudo.")
  .trim()
  .min(10, "A descrição deve ter ao menos 10 caracteres.")
  .max(2000, "A descrição deve ter no máximo 2000 caracteres.")
  .refine(hasNoNulCharacter, INVALID_CHARACTER_MESSAGE);

/** Body of `POST /api/studies`. */
export const createStudyDto = z.strictObject({
  title,
  systemName,
  description,
});
export type CreateStudyDto = z.input<typeof createStudyDto>;

/** Body of `PATCH /api/studies/:studyId`: any subset of the draft fields. */
export const updateStudyDto = z
  .strictObject({
    title: title.optional(),
    systemName: systemName.optional(),
    description: description.optional(),
  })
  .refine(
    (changes) => Object.values(changes).some((value) => value !== undefined),
    "Informe ao menos um campo para atualizar.",
  );
export type UpdateStudyDto = z.input<typeof updateStudyDto>;

/** Dynamic segment shared by every `/api/studies/:studyId` route. */
export const studyParamsDto = z.object({
  studyId: z.uuid("Identificador de estudo inválido."),
});

/** A study as seen by the researcher who owns it. */
export const studyDto = z.object({
  id: z.string(),
  title: z.string(),
  systemName: z.string(),
  description: z.string(),
  status: z.enum(StudyStatus),
  /** Slug of the participant link (`/s/<publicSlug>`); `null` for drafts. */
  publicSlug: z.string().nullable(),
  responseCount: z.number(),
  publishedAt: isoDateTime.nullable(),
  closedAt: isoDateTime.nullable(),
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
});
export type StudyDto = z.output<typeof studyDto>;

/** Response of `GET /api/studies`. */
export interface StudyListDto {
  data: StudyDto[];
  total: number;
}
