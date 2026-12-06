"use client";

import { useTheme, writeTheme } from "@/lib/client-store";

/** Choix clair / sombre (clair par défaut) */
export function ThemeSwitch() {
  const theme = useTheme();
  const dark = theme === "dark";
  return (
    <div className="panel theme-row">
      <span>
        <span className="t-mg">Endrika maizina</span>
        <span className="t-fr">Mode sombre</span>
        <small className="hint" style={{ display: "block" }}>
          <span className="t-mg">Mety amin&apos;ny famakiana amin&apos;ny alina.</span>
          <span className="t-fr">Pratique pour lire la nuit.</span>
        </small>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={dark}
        aria-label="Endrika maizina / Mode sombre"
        className={`switch ${dark ? "is-on" : ""}`}
        onClick={() => writeTheme(dark ? "light" : "dark")}
        suppressHydrationWarning
      >
        <span className="switch-knob" />
      </button>
    </div>
  );
}
