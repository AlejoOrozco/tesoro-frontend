"use client";

import { useEffect, useState } from "react";

import { subscribeDocumentReturn } from "@/lib/document-return";
import { loadVisitorSession, type VisitorSession } from "@/lib/visitor-session";

const LOADING: VisitorSession = { status: "loading" };

/**
 * Login and logout happen on the app host. Coming back to this tab reads
 * `GET /auth/me` again. Logout clears the session cookie, so the next read is signed out.
 */
function subscribeSession(apiOrigin: string | null, setSession: (session: VisitorSession) => void): () => void {
  let controller = new AbortController();
  let current = 0;

  const load = (): void => {
    controller.abort();
    controller = new AbortController();
    const signal = controller.signal;
    const request = ++current;
    void loadVisitorSession(apiOrigin, signal).then((next) => {
      if (signal.aborted || request !== current) return;
      setSession(next);
    });
  };

  load();
  const stopWatching = subscribeDocumentReturn(load);
  return () => {
    current += 1;
    controller.abort();
    stopWatching();
  };
}

/** The first read stays on "loading" so the header does not flash the signed-out label. */
export function useVisitorSession(apiOrigin: string | null): VisitorSession {
  const [session, setSession] = useState<VisitorSession>(LOADING);

  useEffect(() => subscribeSession(apiOrigin, setSession), [apiOrigin]);

  return session;
}
