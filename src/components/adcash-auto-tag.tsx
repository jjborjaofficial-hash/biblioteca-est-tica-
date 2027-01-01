"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    aclib?: {
      runBanner: (options: { zoneId: string }) => void;
    };
  }
}

export function AdcashDisplay() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const zoneId = "12615734";
    const container = containerRef.current;
    if (!container) return;

    const renderBanner = () => {
      if (!window.aclib?.runBanner || !container.isConnected) return;

      // Keep the AdCash call script inside its display container.
      const tag = document.createElement("script");
      tag.type = "text/javascript";
      tag.text = `window.aclib && window.aclib.runBanner({ zoneId: '${zoneId}' });`;
      container.appendChild(tag);
    };

    if (window.aclib?.runBanner) {
      renderBanner();
      return;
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

    library.addEventListener("load", renderBanner, { once: true });
    return () => library?.removeEventListener("load", renderBanner);
  }, []);

  return (
    <div
      ref={containerRef}
      aria-label="Publicidade"
      style={{
        width: "100%",
        minHeight: 90,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    />
  );
}
