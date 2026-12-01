function readEnvVar(getter: () => string | undefined): string | undefined {
  try {
    return getter();
  } catch {
    return undefined;
  }
}

function normalizeApiBaseUrl(url: string): string {
  const trimmed = url.trim().replace(/\/+$/, "");
  return trimmed.endsWith("/api/v1") ? trimmed : `${trimmed}/api/v1`;
}

export const API_BASE_URL = normalizeApiBaseUrl(
  readEnvVar(() => process.env.API_BASE_URL) || "http://localhost:4000/api/v1"
);

export const SAMPLE_PHONE = (
  readEnvVar(() => process.env.SAMPLE_PHONE) || "9876543210"
)
  .replace(/\D/g, "")
  .slice(-10);
