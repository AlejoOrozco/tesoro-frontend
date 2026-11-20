import { logger } from "@/lib/logger";

export type VisitorSession = { readonly status: "loading" } | { readonly status: "anonymous" } | { readonly status: "signed-in" };

const ANONYMOUS: VisitorSession = { status: "anonymous" };
const SIGNED_IN: VisitorSession = { status: "signed-in" };

function isAbortError(cause: unknown): boolean {
  return cause instanceof Error && cause.name === "AbortError";
}

/** `GET /auth/me`. Anything other than 200 is treated as signed out. */
export async function loadVisitorSession(apiOrigin: string | null, signal?: AbortSignal): Promise<VisitorSession> {
  if (apiOrigin === null) return ANONYMOUS;

  try {
    const response = await fetch(`${apiOrigin}/auth/me`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      signal,
    });
    if (response.status === 200) return SIGNED_IN;
    if (response.status !== 401) logger.error(`GET /auth/me failed with status ${response.status}`);
    return ANONYMOUS;
  } catch (cause) {
    if (isAbortError(cause)) return ANONYMOUS;
    logger.error("GET /auth/me failed", cause);
    return ANONYMOUS;
  }
}
