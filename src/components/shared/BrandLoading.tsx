"use client";

import { useEffect, useState } from "react";
import { BriefMark } from "@/components/shared/BriefBrand";

export function BrandLoading({ opening = false }: { opening?: boolean }) {
  const [show, setShow] = useState(opening);
  useEffect(() => {
    if (!opening) return;
    try {
      if (sessionStorage.getItem("briefsetu-opened")) {
        setShow(false);
        return;
      }
    } catch {
      /* Storage may be unavailable. */
    }
    const timer = window.setTimeout(
      () => {
        try {
          sessionStorage.setItem("briefsetu-opened", "1");
        } catch {
          /* Storage may be unavailable. */
        }
        setShow(false);
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 100 : 900,
    );
    return () => window.clearTimeout(timer);
  }, [opening]);
  if (!show && opening) return null;
  return (
    <div
      className={"brand-loading" + (opening ? " brand-loading-opening" : "")}
      role="status"
      aria-label="Loading Brief Setu"
    >
      <div className="brand-loading-content">
        <BriefMark className="h-16 w-16 text-[#52d3c3]" />
        <span className="text-xl font-bold tracking-tight text-white">Brief Setu</span>
        <div className="brand-loading-track">
          <span />
        </div>
        <span className="brand-loading-label">Loading your workspace</span>
      </div>
      {opening && (
        <noscript>
          <style>{`.brand-loading-opening { display: none !important; }`}</style>
        </noscript>
      )}
    </div>
  );
}
