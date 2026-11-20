"use client";

import { useState, type ReactElement } from "react";

import { isHttpUrl } from "@/lib/image-url";

interface RemotePhotoProps {
  readonly url: string | null;
  readonly alt: string;
  readonly className: string;
  readonly emptyClassName?: string;
}

export function RemotePhoto({ url, alt, className, emptyClassName }: RemotePhotoProps): ReactElement | null {
  const [failed, setFailed] = useState(false);
  if (url === null || failed || !isHttpUrl(url)) {
    if (emptyClassName === undefined) return null;
    return <div className={emptyClassName} aria-hidden="true" />;
  }
  return (
    // Remote catalog hosts are not in next/image remotePatterns yet.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt={alt} className={className} onError={() => setFailed(true)} />
  );
}
