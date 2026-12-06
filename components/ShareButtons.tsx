"use client";

import { useState } from "react";
import { getLangMode } from "./LangSwitch";
import { IconCopy, IconFacebook, IconShare, IconWhatsApp } from "./Icons";

type Props = {
  path: string; // ex. /jour/12-06
  text: { fr: string; mg: string }; // texte prêt à partager par langue
};

export function ShareButtons({ path, text }: Props) {
  const [copied, setCopied] = useState(false);

  function payload() {
    const mode = getLangMode();
    const body = mode === "fr" ? text.fr : mode === "mg" ? text.mg : `${text.mg}\n\n${text.fr}`;
    const url = `${window.location.origin}${path}`;
    return { body, url, full: `${body}\n\n${url}` };
  }

  async function nativeShare() {
    const p = payload();
    if (navigator.share) {
      try {
        await navigator.share({ text: p.body, url: p.url });
      } catch {
        /* annulé */
      }
      return;
    }
    copy();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(payload().full);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  function open(kind: "whatsapp" | "facebook") {
    const p = payload();
    const href =
      kind === "whatsapp"
        ? `https://wa.me/?text=${encodeURIComponent(p.full)}`
        : `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(p.url)}`;
    window.open(href, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="share">
      <button type="button" onClick={nativeShare} className="btn share-main">
        <IconShare />
        <span className="t-mg">Zarao</span>
        <span className="t-fr">Partager</span>
      </button>
      <button type="button" onClick={copy} className="btn share-main" aria-live="polite">
        <IconCopy />
        {copied ? (
          <>
            <span className="t-mg">Voadika</span>
            <span className="t-fr">Copié</span>
          </>
        ) : (
          <>
            <span className="t-mg">Adikao</span>
            <span className="t-fr">Copier</span>
          </>
        )}
      </button>
      <button type="button" onClick={() => open("whatsapp")} className="btn btn-icon" aria-label="WhatsApp">
        <IconWhatsApp />
      </button>
      <button type="button" onClick={() => open("facebook")} className="btn btn-icon" aria-label="Facebook">
        <IconFacebook />
      </button>
    </div>
  );
}
