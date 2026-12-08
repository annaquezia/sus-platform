import "server-only";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z
    .string("DATABASE_URL is required.")
    .regex(/^postgres(ql)?:\/\//, "DATABASE_URL must be a PostgreSQL URL."),
  SESSION_TTL_HOURS: z.coerce.number().int().positive().default(168),
});

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | undefined;

/**
 * Typed access to the server environment. This is the only place that reads
 * `process.env` for application settings.
 *
 * Validation is lazy on purpose: `next build` imports every route module, and
 * it must not need a database URL to do so.
 */
export function getEnv(): Env {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(
      `Invalid environment configuration:\n${z.prettifyError(parsed.error)}\nCopy .env.example to .env.local and adjust the values.`,
    );
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}
