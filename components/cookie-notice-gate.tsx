"use client";

import dynamic from "next/dynamic";
import type { ReactElement } from "react";

const CookieNotice = dynamic(() => import("@/components/cookie-notice").then((module) => module.CookieNotice), {
  ssr: false,
});

export function CookieNoticeGate(): ReactElement {
  return <CookieNotice />;
}
