"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    aclib?: {
      runBanner: (options: { zoneId: string }) => void;
    };
  }
}

function AdcashBanner({ zoneId, minHeight, maxWidth }: { zoneId: string; minHeight: number; maxWidth: number }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    const renderBanner = () => {
      if (cancelled || !window.aclib?.runBanner || !container.isConnected || container.dataset.adcashRendered === "true") return;
      container.dataset.adcashRendered = "true";
      const tag = document.createElement("script");
      tag.type = "text/javascript";
      tag.text = `window.aclib && window.aclib.runBanner({ zoneId: '${zoneId}' });`;
      container.appendChild(tag);
    };

    if (window.aclib?.runBanner) {
      renderBanner();
      return () => { cancelled = true; };
    }

    let library = document.getElementById("aclib") as HTMLScriptElement | null;
    if (!library) {
      library = document.createElement("script");
      library.id = "aclib";
      library.type = "text/javascript";
      library.src = "https://acscdn.com/script/aclib.js";
      library.async = true;
      document.head.prepend(library);
    }

    library.addEventListener("load", renderBanner);
    return () => {
      cancelled = true;
      library?.removeEventListener("load", renderBanner);
    };
  }, [zoneId]);

  return (
    <div
      ref={containerRef}
      aria-label="Publicidade"
      style={{
        width: "100%",
        maxWidth,
        minHeight,
        margin: "16px auto",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    />
  );
}

export function AdcashDisplay() {
  return <AdcashBanner zoneId="12615734" minHeight={90} maxWidth={728} />;
}

export function AdcashDisplaySquare() {
  return <AdcashBanner zoneId="12615758" minHeight={250} maxWidth={300} />;
}
