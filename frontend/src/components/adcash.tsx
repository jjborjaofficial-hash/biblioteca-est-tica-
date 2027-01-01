"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    aclib?: {
      runBanner: (options: { zoneId: string }) => void;
      runInPagePush: (options: { zoneId: string; maxAds: number }) => void;
      runPop: (options: { zoneId: string }) => void;
    };
  }
}

function useAdcashLibrary(onReady: () => void) {
  useEffect(() => {
    let cancelled = false;
    const ready = () => { if (!cancelled) onReady(); };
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
      document.head.prepend(library);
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
  const renderBanner = () => {
    const container = containerRef.current;
    if (!container || !window.aclib?.runBanner || !container.isConnected || container.dataset.adcashRendered === "true") return;
    container.dataset.adcashRendered = "true";
    const tag = document.createElement("script");
    tag.type = "text/javascript";
    tag.text = `window.aclib && window.aclib.runBanner({ zoneId: '${zoneId}' });`;
    container.appendChild(tag);
  };
  useAdcashLibrary(renderBanner);
  return <div ref={containerRef} aria-label="Publicidade" style={{ width: "100%", maxWidth, minHeight, margin: "16px auto", display: "flex", justifyContent: "center", alignItems: "center", overflow: "hidden" }} />;
}

export function AdcashDisplay() {
  return <AdcashBanner zoneId="12615734" minHeight={90} maxWidth={728} />;
}

export function AdcashDisplaySquare() {
  return <AdcashBanner zoneId="12615758" minHeight={250} maxWidth={300} />;
}

export function AdcashEngagementFormats() {
  const initialized = useRef(false);
  const initialize = () => {
    if (initialized.current || !window.aclib?.runInPagePush || !window.aclib.runPop) return;
    initialized.current = true;
    const push = document.createElement("script");
    push.type = "text/javascript";
    push.text = "window.aclib.runInPagePush({ zoneId: '12615742', maxAds: 2 });";
    document.body.appendChild(push);
    const pop = document.createElement("script");
    pop.type = "text/javascript";
    pop.text = "window.aclib.runPop({ zoneId: '12615750' });";
    document.body.appendChild(pop);
  };
  useAdcashLibrary(initialize);
  return null;
}
