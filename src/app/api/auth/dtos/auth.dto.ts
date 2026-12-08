import { z } from "zod";
import {
  hasNoNulCharacter,
  INVALID_CHARACTER_MESSAGE,
  isoDateTime,
} from "@/app/api/dtos/shared.dto";

const email = z
  .string("Informe o e-mail.")
  .trim()
  .toLowerCase()
  .pipe(
    z
      .email("Informe um e-mail válido.")
      .max(254, "O e-mail deve ter no máximo 254 caracteres."),
  );

/** Body of `POST /api/auth/register`. */
export const registerDto = z.strictObject({
  name: z
    .string("Informe o nome.")
    .trim()
    .min(2, "O nome deve ter ao menos 2 caracteres.")
    .max(120, "O nome deve ter no máximo 120 caracteres.")
    .refine(hasNoNulCharacter, INVALID_CHARACTER_MESSAGE),
  email,
  password: z
    .string("Informe a senha.")
    .min(8, "A senha deve ter ao menos 8 caracteres.")
    .max(128, "A senha deve ter no máximo 128 caracteres."),
});
export type RegisterDto = z.input<typeof registerDto>;

/** Body of `POST /api/auth/login`. */
export const loginDto = z.strictObject({
  email,
  password: z
    .string("Informe a senha.")
    .min(1, "Informe a senha.")
    .max(128, "A senha deve ter no máximo 128 caracteres."),
});
export type LoginDto = z.input<typeof loginDto>;

/** The signed-in researcher, as returned by the auth routes. */
export const researcherDto = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  createdAt: isoDateTime,
});
export type ResearcherDto = z.output<typeof researcherDto>;
