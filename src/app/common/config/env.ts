import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce
    .number()
    .positive("Port number must be positive number")
    .default(8080),
  NODE_ENV: z.string(),
  DATABASE_URL: z.string().startsWith("postgres"),
  APP_URL: z.string(),
  KEY_ID: z.string(),
});

function createEnv(env: NodeJS.ProcessEnv) {
  const result = envSchema.safeParse(env);

  if (!result.success) {
    console.log(`[Error] from Env credentials`);
    console.log(`[Error]: ${result.error}`);
    throw result.error;
  }

  return result.data;
}

export const env = createEnv(process.env);
