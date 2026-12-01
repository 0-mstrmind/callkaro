import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ quiet: true });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(5000),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
  JWT_ACCESS_SECRET: z.string().min(1, "JWT_ACCESS_SECRET is required"),
  JWT_ACCESS_EXPIRES_IN: z.string().default("1d"),
  JWT_REFRESH_SECRET: z.string().min(1, "JWT_REFRESH_SECRET is required"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().default(100),
  CALLKARO_API_BASE_URL: z.string().url().default("https://api.callkaro.ai"),
  CALLKARO_API_KEY: z.string().optional(),
  CALLKARO_AGENT_ID: z.string().optional(),
  CALLKARO_FROM_NUMBER: z.string().optional(),
  CALLKARO_WEBHOOK_SECRET: z.string().optional(),
  CALLING_WINDOW_START_HOUR: z.coerce.number().int().min(0).max(23).default(9),
  CALLING_WINDOW_END_HOUR: z.coerce.number().int().min(0).max(23).default(20),
  ADMIN_PASSWORD: z.string().min(1).default("callkaro@123"),
  CORS_ALLOWED_ORIGINS: z
    .string()
    .default("http://localhost:3000,http://127.0.0.1:3000")
    .transform((val) =>
      val
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
    ),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Invalid environment variables: ${JSON.stringify(parsed.error.flatten().fieldErrors)}`);
}

export const env = parsed.data;
