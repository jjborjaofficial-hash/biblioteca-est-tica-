"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    aclib?: {
      runAutoTag: (options: { zoneId: string }) => void;
    };
  }
}

export function AdcashAutoTag() {
  useEffect(() => {
    const zoneId = "lrplduejye";
    const existing = document.getElementById("aclib") as HTMLScriptElement | null;

    const run = () => {
      if (window.aclib?.runAutoTag) {
        window.aclib.runAutoTag({ zoneId });
      }
    };

    if (window.aclib?.runAutoTag) {
      run();
      return;
    }

    if (existing) {
      existing.addEventListener("load", run, { once: true });
      return () => existing.removeEventListener("load", run);
    }

    const script = document.createElement("script");
    script.id = "aclib";
    script.type = "text/javascript";
    script.src = "https://acscdn.com/script/aclib.js";
    script.async = true;
    script.addEventListener("load", run, { once: true });
    document.head.prepend(script);

    return () => script.removeEventListener("load", run);
  }, []);

  return null;
}
