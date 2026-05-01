const RAW_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, "");

const TOKEN_KEY = "medai-token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

interface RequestOptions {
  method?: Method;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  signal?: AbortSignal;
  auth?: boolean;
}

function buildUrl(path: string, query?: RequestOptions["query"]) {
  const url = new URL(API_BASE_URL + (path.startsWith("/") ? path : "/" + path));
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    });
  }
  return url.toString();
}

export async function apiRequest<T = unknown>(
  path: string,
  opts: RequestOptions = {}
): Promise<T> {
  const { method = "GET", body, query, signal, auth = true } = opts;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (auth) {
    const tok = tokenStore.get();
    if (tok) headers.Authorization = `Bearer ${tok}`;
  }

  let res: Response;
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (e: any) {
    throw new ApiError(e?.message || "Network error", 0);
  }

  let json: any = null;
  const text = await res.text();
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = { raw: text };
    }
  }

  if (!res.ok) {
    if (res.status === 401) {
      tokenStore.clear();
      if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
        // soft redirect handled by guards reading the token
      }
    }
    const msg = json?.error || json?.message || `Request failed (${res.status})`;
    throw new ApiError(msg, res.status, json?.code);
  }

  if (json && typeof json === "object" && "success" in json) {
    if (json.success === false) {
      throw new ApiError(json.error || "Request failed", res.status, json.code);
    }
    return (json.data ?? json) as T;
  }
  return json as T;
}

export const api = {
  get: <T>(p: string, q?: RequestOptions["query"]) => apiRequest<T>(p, { query: q }),
  post: <T>(p: string, body?: unknown) => apiRequest<T>(p, { method: "POST", body }),
  patch: <T>(p: string, body?: unknown) => apiRequest<T>(p, { method: "PATCH", body }),
  put: <T>(p: string, body?: unknown) => apiRequest<T>(p, { method: "PUT", body }),
  delete: <T>(p: string) => apiRequest<T>(p, { method: "DELETE" }),
};