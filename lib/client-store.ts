"use client";

import { useSyncExternalStore } from "react";
import { todayKey } from "./dates";

export type LangMode = "mg" | "fr" | "both";

const noopSubscribe = () => () => {};

// ---- Langue (stockée sur <html data-lang> + localStorage) ----
function subscribeLang(cb: () => void) {
  window.addEventListener("langchange", cb);
  return () => window.removeEventListener("langchange", cb);
}

export function readLangMode(): LangMode {
  if (typeof document === "undefined") return "mg";
  const v = document.documentElement.dataset.lang;
  return v === "fr" || v === "both" ? v : "mg";
}

export function writeLangMode(value: LangMode) {
  document.documentElement.dataset.lang = value;
  try {
    localStorage.setItem("lang", value);
  } catch {}
  window.dispatchEvent(new CustomEvent("langchange", { detail: value }));
}

export function useLangMode(): LangMode {
  return useSyncExternalStore(subscribeLang, readLangMode, () => "mg");
}

// ---- Thème (clair par défaut ; sombre seulement si choisi) ----
export type ThemeMode = "light" | "dark";

function subscribeTheme(cb: () => void) {
  window.addEventListener("themechange", cb);
  return () => window.removeEventListener("themechange", cb);
}

export function readTheme(): ThemeMode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function writeTheme(value: ThemeMode) {
  const root = document.documentElement;
  if (value === "dark") root.dataset.theme = "dark";
  else delete root.dataset.theme;
  try {
    localStorage.setItem("theme", value);
  } catch {}
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = value === "dark" ? "#0e1430" : "#ffffff";
  window.dispatchEvent(new CustomEvent("themechange", { detail: value }));
}

export function useTheme(): ThemeMode {
  return useSyncExternalStore(subscribeTheme, readTheme, () => "light");
}

// ---- Date du jour (calculée sur l'appareil) ----
export function useTodayKey(): string | null {
  return useSyncExternalStore(noopSubscribe, () => todayKey(), () => null);
}

/**
 * Service worker prêt, ou null s'il n'est pas installé (mode développement, navigateur privé…).
 * `navigator.serviceWorker.ready` ne se termine jamais sans service worker : on limite l'attente.
 */
export async function swReady(timeoutMs = 4000): Promise<ServiceWorkerRegistration | null> {
  if (!("serviceWorker" in navigator)) return null;
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs));
  return Promise.race([navigator.serviceWorker.ready, timeout]);
}

// ---- Fonctionnalités du navigateur ----
export function useHasServiceWorker(): boolean {
  return useSyncExternalStore(noopSubscribe, () => "serviceWorker" in navigator, () => false);
}
