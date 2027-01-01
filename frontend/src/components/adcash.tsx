"use client";

import { useCallback, useEffect, useRef } from "react";

declare global {
  interface Window {
    aclib?: {
      runBanner: (options: { zoneId: string; renderIn: string }) => void;
      runInPagePush: (options: { zoneId: string }) => void;
      runPop: (options: { zoneId: string }) => void;
    };
  }
}

function useAdcashLibrary(onReady: () => void) {
  useEffect(() => {
    let cancelled = false;
    const ready = () => {
      if (!cancelled && window.aclib) onReady();
    };

    if (window.aclib) {
      ready();
      return () => { cancelled = true; };
    }

    let library = document.getElementById("aclib") as HTMLScriptElement | null;
    if (!library) {
      library = document.createElement("script");
      library.id = "aclib";
      library.type = "text/javascript";
      library.src = "https://acscdn.com/script/aclib.js";
      library.async = true;
      document.head.appendChild(library);
    }

    library.addEventListener("load", ready);
    return () => {
      cancelled = true;
      library?.removeEventListener("load", ready);
    };
  }, [onReady]);
}

function AdcashBanner({ zoneId, minHeight, maxWidth }: { zoneId: string; minHeight: number; maxWidth: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const selector = `#adcash-zone-${zoneId}`;

  const renderBanner = useCallback(() => {
    const container = containerRef.current;
    if (!container || !container.isConnected || !window.aclib?.runBanner) return;
    if (container.dataset.adcashRendered === "true") return;

    container.dataset.adcashRendered = "true";
    window.aclib.runBanner({ zoneId, renderIn: selector });
  }, [zoneId, selector]);

  useAdcashLibrary(renderBanner);

  return (
    <div
      id={`adcash-zone-${zoneId}`}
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

export function AdcashEngagementFormats() {
  const initialized = useRef(false);

  const initialize = useCallback(() => {
    if (initialized.current || !window.aclib?.runInPagePush || !window.aclib.runPop) return;

    initialized.current = true;
    window.aclib.runInPagePush({ zoneId: "12615742" });
    window.aclib.runPop({ zoneId: "12615750" });
  }, []);

  useAdcashLibrary(initialize);
  return null;
}
