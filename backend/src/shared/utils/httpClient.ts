import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type Method,
} from "axios";

export class HttpClientError extends Error {
  status?: number;
  data?: unknown;

  constructor(
    message: string,
    options?: { status?: number; data?: unknown }
  ) {
    super(message);
    this.name = "HttpClientError";
    this.status = options?.status;
    this.data = options?.data;
  }
}

export interface HttpQueryOptions<TBody = unknown> {
  url: string;
  method?: Method;
  data?: TBody;
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
  timeout?: number;
  config?: Omit<
    AxiosRequestConfig<TBody>,
    "url" | "method" | "data" | "params" | "headers" | "timeout"
  >;
}

export function createHttpClient(options: {
  baseURL?: string;
  headers?: Record<string, string>;
  timeout?: number;
}): AxiosInstance {
  return axios.create({
    baseURL: options.baseURL,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    timeout: options.timeout ?? 15000,
  });
}

export async function httpQuery<TResponse = unknown, TBody = unknown>(
  client: AxiosInstance,
  {
    url,
    method = "GET",
    data,
    params,
    headers,
    timeout,
    config,
  }: HttpQueryOptions<TBody>
): Promise<TResponse> {
  try {
    const response: AxiosResponse<TResponse> = await client.request<
      TResponse,
      AxiosResponse<TResponse>,
      TBody
    >({
      url,
      method,
      data,
      params,
      headers,
      timeout,
      ...config,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new HttpClientError(error.message, {
        status: error.response?.status,
        data: error.response?.data,
      });
    }
    throw error;
  }
}
