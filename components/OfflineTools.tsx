"use client";

import { useEffect, useState } from "react";
import { swReady, useHasServiceWorker } from "@/lib/client-store";
import { IconCheck, IconDownload } from "./Icons";

/** Enregistre le service worker et propose de télécharger tout le livre pour le hors-ligne */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production" && !process.env.NEXT_PUBLIC_SW_DEV) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((reg) => reg.active?.postMessage({ type: "warm" }))
      .catch((e) => console.error("SW", e));
  }, []);
  return null;
}

export function DownloadAll() {
  const [state, setState] = useState<"idle" | "busy" | "done" | "na">("idle");
  const hasSW = useHasServiceWorker();

  useEffect(() => {
    if (!hasSW) return;
    const onMsg = (e: MessageEvent) => {
      if (e.data?.type === "download-all-done") setState("done");
    };
    navigator.serviceWorker.addEventListener("message", onMsg);
    return () => navigator.serviceWorker.removeEventListener("message", onMsg);
  }, [hasSW]);

  async function start() {
    setState("busy");
    const reg = await swReady();
    if (!reg?.active) return setState("na");
    reg.active.postMessage({ type: "download-all" });
  }

  if (!hasSW) return null;
  if (state === "na") {
    return (
      <p className="hint">
        <span className="t-mg">Tsy mandeha amin&apos;ity fomba fanokafana ity. Sokafy amin&apos;ny TESTER.cmd ilay app.</span>
        <span className="t-fr">Indisponible dans ce mode d&apos;ouverture. Lancez l&apos;app avec TESTER.cmd.</span>
      </p>
    );
  }
  return (
    <button className="btn" onClick={start} disabled={state !== "idle"}>
      {state === "idle" && (
        <>
          <IconDownload />
          <span className="t-mg">Alaivo ho azo vakiana tsy misy internet ny taona manontolo</span>
          <span className="t-fr">Télécharger toute l&apos;année pour lire hors ligne</span>
        </>
      )}
      {state === "busy" && (
        <>
          <span className="t-mg">Eo am-pandraisana…</span>
          <span className="t-fr">Téléchargement…</span>
        </>
      )}
      {state === "done" && (
        <>
          <IconCheck />
          <span className="t-mg">Vita ! Azo vakiana na tsy misy internet aza.</span>
          <span className="t-fr">Terminé ! Lisible même sans Internet.</span>
        </>
      )}
    </button>
  );
}
