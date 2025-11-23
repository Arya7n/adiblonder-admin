import { api } from "./api-client";

/**
 * Common API handler
 */
export type RequestMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

interface ApiRequestOptions {
  method?: RequestMethod;
  url: string;
  data?: any;
  params?: Record<string, any>;
  headers?: Record<string, string>;
}

export async function ApiHandler<T = any>({
  method = 'GET',
  url,
  data = {},
  params,
  headers = {},
}: ApiRequestOptions): Promise<T> {
  try {
    const response = await api.request<T>({
      url,
      method,
      data,
      params,
      headers,
      
    });

    return response as T;
  } catch (err) {
    throw err;
  }
}
