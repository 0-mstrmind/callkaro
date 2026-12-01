declare global {
  interface Window {
    __ENV__?: {
      BUN_PUBLIC_API_BASE_URL?: string;
      BUN_PUBLIC_SAMPLE_PHONE?: string;
    };
  }
}

export type PublicEnvKey =
  | "BUN_PUBLIC_API_BASE_URL"
  | "BUN_PUBLIC_SAMPLE_PHONE";

export async function loadRuntimeEnv(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const response = await fetch("/env.json", { cache: "no-store" });
    const contentType = response.headers.get("content-type") ?? "";
    if (response.ok && contentType.includes("application/json")) {
      window.__ENV__ = (await response.json()) as Window["__ENV__"];
    }
  } catch {
    // Fallback to build-time process.env or default values
  }
}

export function getPublicEnv(key: PublicEnvKey, fallback: string): string {
  if (typeof window !== "undefined") {
    const runtimeValue = window.__ENV__?.[key];
    if (runtimeValue && runtimeValue.trim()) {
      return runtimeValue.trim();
    }
  }

  if (typeof process !== "undefined") {
    const processValue =
      key === "BUN_PUBLIC_API_BASE_URL"
        ? process.env.BUN_PUBLIC_API_BASE_URL
        : process.env.BUN_PUBLIC_SAMPLE_PHONE;
    if (processValue && processValue.trim()) {
      return processValue.trim();
    }
  }

  return fallback;
}
