import axios, {
  type AxiosRequestConfig,
  type AxiosResponse,
  type Method,
} from "axios";

export class ApiClientError extends Error {
  status?: number;
  errors?: unknown[];
  data?: unknown;

  constructor(
    message: string,
    options?: { status?: number; errors?: unknown[]; data?: unknown }
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = options?.status;
    this.errors = options?.errors;
    this.data = options?.data;
  }
}

const API_BASE_URL =
  (typeof process !== "undefined"
    ? process.env.BUN_PUBLIC_API_BASE_URL
    : undefined) || "http://localhost:4000/api/v1";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

export interface ApiQueryOptions<TBody = unknown> {
  url: string;
  method?: Method;
  data?: TBody;
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  config?: Omit<
    AxiosRequestConfig<TBody>,
    "url" | "method" | "data" | "params" | "headers" | "signal"
  >;
}

export function normalizeApiError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (axios.isAxiosError<{ message?: string; errors?: unknown[] }>(error)) {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Request failed. Please try again.";
    return new ApiClientError(message, {
      status: error.response?.status,
      errors: error.response?.data?.errors,
      data: error.response?.data,
    });
  }

  if (error instanceof Error) {
    return new ApiClientError(error.message);
  }

  return new ApiClientError("An unexpected error occurred.");
}

export async function apiQuery<TResponse = unknown, TBody = unknown>({
  url,
  method = "GET",
  data,
  params,
  headers,
  signal,
  config,
}: ApiQueryOptions<TBody>): Promise<TResponse> {
  try {
    const response: AxiosResponse<TResponse> = await api.request<
      TResponse,
      AxiosResponse<TResponse>,
      TBody
    >({
      url,
      method,
      data,
      params,
      headers,
      signal,
      ...config,
    });
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const apiGet = <TResponse = unknown>(
  url: string,
  options?: Omit<ApiQueryOptions<never>, "url" | "method" | "data">
) => apiQuery<TResponse, never>({ ...options, url, method: "GET" });

export const apiPost = <TResponse = unknown, TBody = unknown>(
  url: string,
  data?: TBody,
  options?: Omit<ApiQueryOptions<TBody>, "url" | "method" | "data">
) => apiQuery<TResponse, TBody>({ ...options, url, method: "POST", data });

export const apiPut = <TResponse = unknown, TBody = unknown>(
  url: string,
  data?: TBody,
  options?: Omit<ApiQueryOptions<TBody>, "url" | "method" | "data">
) => apiQuery<TResponse, TBody>({ ...options, url, method: "PUT", data });

export const apiPatch = <TResponse = unknown, TBody = unknown>(
  url: string,
  data?: TBody,
  options?: Omit<ApiQueryOptions<TBody>, "url" | "method" | "data">
) => apiQuery<TResponse, TBody>({ ...options, url, method: "PATCH", data });

export const apiDelete = <TResponse = unknown>(
  url: string,
  options?: Omit<ApiQueryOptions<never>, "url" | "method" | "data">
) => apiQuery<TResponse, never>({ ...options, url, method: "DELETE" });
