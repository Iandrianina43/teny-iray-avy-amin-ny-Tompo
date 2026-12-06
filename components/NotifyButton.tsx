"use client";

import { useCallback, useEffect, useState } from "react";
import { swReady } from "@/lib/client-store";
import { IconBell, IconCheck, IconSend, IconShare } from "./Icons";
import { getLangMode } from "./LangSwitch";

type Status = "loading" | "unsupported" | "ios-install" | "denied" | "no-sw" | "off" | "on" | "busy" | "error";

const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

function isIos() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}
function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

async function save(sub: PushSubscription) {
  const res = await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription: sub.toJSON(), lang: getLangMode() }),
  });
  if (!res.ok) throw new Error(await res.text());
}

async function detectStatus(): Promise<Status> {
  const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (!supported) return isIos() && !isStandalone() ? "ios-install" : "unsupported";
  if (Notification.permission === "denied") return "denied";
  const reg = await swReady();
  if (!reg) return "no-sw";
  const sub = await reg.pushManager.getSubscription();
  return sub ? "on" : "off";
}

export function NotifyButton() {
  const [status, setStatus] = useState<Status>("loading");
  const [test, setTest] = useState<"idle" | "busy" | "ok" | "fail">("idle");

  const refresh = useCallback(() => {
    detectStatus().then(setStatus, () => setStatus("error"));
  }, []);

  useEffect(() => {
    detectStatus().then(setStatus, () => setStatus("error"));
    // si la langue change, on met à jour la langue des notifications
    const onLang = async () => {
      const reg = await swReady(1000);
      const sub = await reg?.pushManager.getSubscription();
      if (sub) save(sub).catch(() => {});
    };
    window.addEventListener("langchange", onLang);
    return () => window.removeEventListener("langchange", onLang);
  }, [refresh]);

  async function enable() {
    setStatus("busy");
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") return setStatus(perm === "denied" ? "denied" : "off");
      const reg = await swReady();
      if (!reg) return setStatus("no-sw");
      const sub =
        (await reg.pushManager.getSubscription()) ||
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID),
        }));
      await save(sub);
      setStatus("on");
    } catch (e) {
      console.error(e);
      setStatus("error");
    }
  }

  async function sendTest() {
    setTest("busy");
    try {
      const reg = await swReady();
      const sub = await reg?.pushManager.getSubscription();
      if (!sub) return setStatus("off");
      const res = await fetch("/api/push/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: sub.toJSON(), lang: getLangMode() }),
      });
      setTest(res.ok ? "ok" : "fail");
    } catch {
      setTest("fail");
    }
    setTimeout(() => setTest("idle"), 4000);
  }

  async function disable() {
    setStatus("busy");
    try {
      const reg = await swReady();
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await fetch("/api/push/unsubscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        }).catch(() => {});
        await sub.unsubscribe();
      }
      setStatus("off");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="notify">
      {status === "loading" && (
        <p className="hint">
          <span className="t-mg">Andraso kely…</span>
          <span className="t-fr">Un instant…</span>
        </p>
      )}
      {status === "no-sw" && (
        <p className="hint">
          <span className="t-mg">
            Tsy mandeha amin&apos;ity fomba fanokafana ity ny fampahatsiahivana. Sokafy amin&apos;ny TESTER.cmd na
            amin&apos;ny tranonkala ilay app.
          </span>
          <span className="t-fr">
            Les notifications ne fonctionnent pas dans ce mode d&apos;ouverture. Lancez l&apos;app avec TESTER.cmd ou
            ouvrez-la depuis le site en ligne.
          </span>
        </p>
      )}
      {status === "off" && (
        <button className="btn btn-primary" onClick={enable}>
          <IconBell />
          <span className="t-mg">Alefaso isaky ny misasakalina ny andinin-teny</span>
          <span className="t-fr">Recevoir le verset chaque nuit à minuit</span>
        </button>
      )}
      {status === "busy" && (
        <button className="btn" disabled>
          <span className="t-mg">Andraso kely…</span>
          <span className="t-fr">Un instant…</span>
        </button>
      )}
      {status === "on" && (
        <div className="notify-on">
          <p className="notify-status">
            <IconCheck />
            <span className="t-mg">Ho voarainao isaky ny misasakalina (ora Malagasy) ny andinin-teny.</span>
            <span className="t-fr">Vous recevrez le verset chaque nuit à minuit (heure de Madagascar).</span>
          </p>
          <button className="btn" onClick={sendTest} disabled={test === "busy"} style={{ margin: "8px 0" }}>
            {test === "idle" && (
              <>
                <IconSend />
                <span className="t-mg">Andramo izao (fampahatsiahivana fanandramana)</span>
                <span className="t-fr">Envoyer une notification de test maintenant</span>
              </>
            )}
            {test === "busy" && (
              <>
                <span className="t-mg">Alefa…</span>
                <span className="t-fr">Envoi…</span>
              </>
            )}
            {test === "ok" && (
              <>
                <span className="t-mg">Lasa ! Jereo ny fampahatsiahivana.</span>
                <span className="t-fr">Envoyée ! Regardez vos notifications.</span>
              </>
            )}
            {test === "fail" && (
              <>
                <span className="t-mg">Tsy lasa. Avereno.</span>
                <span className="t-fr">Échec de l&apos;envoi. Réessayez.</span>
              </>
            )}
          </button>
          <button className="link" onClick={disable}>
            <span className="t-mg">Ajanony ny fampahatsiahivana</span>
            <span className="t-fr">Désactiver les notifications</span>
          </button>
        </div>
      )}
      {status === "denied" && (
        <p className="hint">
          <span className="t-mg">Voasakana ny fampahatsiahivana. Sokafy ao amin&apos;ny fikirakirana (paramètres) ny navigateur hamelana azy.</span>
          <span className="t-fr">Les notifications sont bloquées. Autorisez-les dans les paramètres du navigateur pour ce site.</span>
        </p>
      )}
      {status === "ios-install" && (
        <div className="hint">
          <p>
            <strong className="t-mg">Amin&apos;ny iPhone :</strong>
            <strong className="t-fr">Sur iPhone :</strong>
          </p>
          <ol>
            <li>
              <span className="t-mg">Tsindrio ny bokotra « Partager » <IconShare className="inline-icon" /> ao amin&apos;ny Safari</span>
              <span className="t-fr">Touchez le bouton « Partager » <IconShare className="inline-icon" /> dans Safari</span>
            </li>
            <li>
              <span className="t-mg">Safidio « Sur l&apos;écran d&apos;accueil »</span>
              <span className="t-fr">Choisissez « Sur l&apos;écran d&apos;accueil »</span>
            </li>
            <li>
              <span className="t-mg">Sokafy avy eo ilay app ary tsindrio eto indray</span>
              <span className="t-fr">Ouvrez ensuite l&apos;app depuis l&apos;écran d&apos;accueil et revenez ici</span>
            </li>
          </ol>
        </div>
      )}
      {status === "unsupported" && (
        <p className="hint">
          <span className="t-mg">Tsy mahazaka fampahatsiahivana ity navigateur ity. Andramo Chrome na Safari.</span>
          <span className="t-fr">Ce navigateur ne gère pas les notifications. Essayez Chrome ou Safari.</span>
        </p>
      )}
      {status === "error" && (
        <p className="hint">
          <span className="t-mg">Nisy olana. Avereno afaka kelikely.</span>
          <span className="t-fr">Une erreur est survenue. Réessayez dans un moment.</span>{" "}
          <button className="link" onClick={refresh}>
            <span className="t-mg">Avereno</span>
            <span className="t-fr">Réessayer</span>
          </button>
        </p>
      )}
    </div>
  );
}
