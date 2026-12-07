import { getLocalCatalogResponse } from "./localCatalog";

// Typed fetch layer over the FastAPI backend. Base is the relative "/api" prefix so the
// same code works in dev (Vite proxies /api → :8001) and behind a single origin in prod.
const BASE = "/api";
let catalogFallbackLogged = false;
const useBundledCatalog = import.meta.env.VITE_STATIC_CATALOG === "true";

// Fields are declared, not constructor parameter properties: tsconfig sets
// erasableSyntaxOnly, which rejects `constructor(readonly status: number)`.
export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, body: unknown) {
    super(`request failed with ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

type JsonBody = unknown;

async function request<T>(method: string, path: string, body?: JsonBody): Promise<T> {
  // Firebase auth and customer orders use the Firebase SDK; this layer is for REST API calls.
  const res = await fetch(`${BASE}${path}`, {
    method,
    credentials: "include",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  // FastAPI reports request-validation failures as 422 with a {detail: [...]} body.
  if (!res.ok) {
    const errBody = await res.json().catch(() => null);
    throw new ApiError(res.status, errBody);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

// The response type is yours to declare: nothing infers across the Python boundary, so a
// TS interface here mirrors the endpoint's Pydantic model by hand — keep the two in sync.
export const apiGet = <T>(path: string) => {
  if (useBundledCatalog && path.startsWith("/products")) {
    const localResponse = getLocalCatalogResponse(path);
    if (localResponse !== undefined) return Promise.resolve(localResponse as T);
  }

  const response = request<T>("GET", path);
  if (!path.startsWith("/products")) return response;

  return response.catch((error: unknown) => {
    const backendUnavailable =
      error instanceof TypeError || (error instanceof ApiError && error.status >= 500);
    if (!backendUnavailable) throw error;

    const localResponse = getLocalCatalogResponse(path);
    if (localResponse === undefined) throw error;

    if (!catalogFallbackLogged) {
      console.warn("Catalog API is unavailable; showing the bundled product catalog instead.", error);
      catalogFallbackLogged = true;
    }
    return localResponse as T;
  });
};
export const apiPost = <T>(path: string, body?: JsonBody) => request<T>("POST", path, body);
export const apiPut = <T>(path: string, body?: JsonBody) => request<T>("PUT", path, body);
export const apiPatch = <T>(path: string, body?: JsonBody) =>
  request<T>("PATCH", path, body);
export const apiDelete = <T>(path: string) => request<T>("DELETE", path);
