"use client";

import { useEffect, useRef, useState } from "react";

export function BridgeVisual() {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePlayback = () => {
      const player = video.current;
      if (!player) return;
      if (motion.matches) player.pause();
      else
        void player.play().catch(() => {
          /* The poster remains available if autoplay is blocked. */
        });
    };
    updatePlayback();
    motion.addEventListener("change", updatePlayback);
    return () => motion.removeEventListener("change", updatePlayback);
  }, []);

  return (
    <figure
      className="mk-hero-video"
      aria-label="Brief Setu connects the Client Hub with the Freelancer and Agency Hub"
    >
      {failed ? (
        <img src="/briefsetu-bridge-poster.svg" alt="" />
      ) : (
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="auto"
          poster="/briefsetu-bridge-poster.svg"
          onError={() => setFailed(true)}
          aria-hidden="true"
        >
          <source src="/briefsetu-bridge.mp4" type="video/mp4" />
        </video>
      )}
      <figcaption className="sr-only">
        A glowing bridge connects the Client Hub and the Freelancer &amp; Agency Hub.
      </figcaption>
    </figure>
  );
}
