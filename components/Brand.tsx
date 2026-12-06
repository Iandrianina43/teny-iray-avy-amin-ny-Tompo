// Logo « Tsihy » (croix tressée) et bande tressée. Les couleurs viennent du CSS
// (--logo-v / --logo-h) pour suivre le mode clair ou sombre.

const V = "M98 22H122V100H98ZM98 134H122V226H98ZM134 22H158V66H134ZM134 100H158V226H134Z";
const H = "M50 72H92V94H50ZM128 72H206V94H128ZM50 106H128V128H50ZM164 106H206V128H164Z";

export function LogoMark({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="40 12 176 224"
      width={Math.round((size * 176) / 224)}
      height={size}
      className={`logo-mark ${className}`}
      aria-hidden
    >
      <path className="logo-v" d={V} />
      <path className="logo-h" d={H} />
    </svg>
  );
}

/** Bande de vannerie sous l'en-tête : carrés de lanières horizontales puis verticales */
export function WeaveBand() {
  return (
    <svg className="weave-band" width="100%" height="16" aria-hidden>
      <defs>
        <pattern id="tsihy-weave" width="32" height="16" patternUnits="userSpaceOnUse">
          <rect className="logo-h" x="2" y="3" width="13" height="4" />
          <rect className="logo-h" x="2" y="9" width="13" height="4" />
          <rect className="logo-v" x="19" y="2" width="4" height="12" />
          <rect className="logo-v" x="26" y="2" width="4" height="12" />
        </pattern>
      </defs>
      <rect width="100%" height="16" fill="url(#tsihy-weave)" />
    </svg>
  );
}
