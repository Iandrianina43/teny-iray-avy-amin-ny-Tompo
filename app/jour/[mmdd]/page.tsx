import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Bi } from "@/components/Bi";
import { DoneButton } from "@/components/DoneButton";
import { IconChevron } from "@/components/Icons";
import { ShareButtons } from "@/components/ShareButtons";
import { TodayBadge } from "@/components/TodayBadge";
import { Weekday, WeekStrip } from "@/components/WeekStrip";
import { ALL_KEYS, formatKey, isValidKey, MONTHS, splitKey } from "@/lib/dates";
import { getDevotion, type Devotion } from "@/lib/devotions";

export function generateStaticParams() {
  return ALL_KEYS.map((mmdd) => ({ mmdd }));
}

export async function generateMetadata({ params }: PageProps<"/jour/[mmdd]">): Promise<Metadata> {
  const { mmdd } = await params;
  const d = isValidKey(mmdd) ? getDevotion(mmdd) : null;
  if (!d) return {};
  return {
    title: `${d.title.mg} — ${formatKey(mmdd, "mg")}`,
    description: `${d.verse.mg} (${d.ref.mg})`,
    openGraph: {
      title: `${d.title.mg} · ${d.title.fr}`,
      description: `« ${d.verse.mg} » — ${d.ref.mg}`,
      type: "article",
    },
  };
}

function paragraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Début du texte, coupé proprement à ~38 caractères */
function snippet(text: string) {
  const first = text.split(/(?<=[.!?;:])\s/)[0];
  if (first.length <= 40) return first.replace(/[.;:]$/, "");
  return first.slice(0, 38).replace(/\s+\S*$/, "") + "…";
}

/** Temps de lecture estimé, en minutes */
function minutes(text: string) {
  return Math.max(1, Math.round(text.split(/\s+/).length / 170));
}

function shareText(d: Devotion, lang: "fr" | "mg", key: string) {
  return `${formatKey(key, lang)} — ${d.title[lang]}\n\n« ${d.verse[lang]} »\n— ${d.ref[lang]}`;
}

function dayOnly(key: string, lang: "fr" | "mg") {
  const { day } = splitKey(key);
  return lang === "fr" && day === 1 ? "1er" : String(day);
}

export default async function DayPage({ params }: PageProps<"/jour/[mmdd]">) {
  const { mmdd } = await params;
  if (!isValidKey(mmdd)) notFound();
  const d = getDevotion(mmdd);
  if (!d) notFound();

  const { month } = splitKey(mmdd);
  const long = Math.max(d.verse.mg.length, d.verse.fr.length) > 200;

  return (
    <article className="day">
      <header className="day-head">
        <div className="day-head-text">
          <h1 className="day-date">
            <span className="t-mg">
              {dayOnly(mmdd, "mg")} {MONTHS.mg[month - 1]}
            </span>
            <span className="t-fr">
              {dayOnly(mmdd, "fr")} {MONTHS.fr[month - 1]}
            </span>
          </h1>
          <Weekday dayKey={mmdd} />
        </div>
        <TodayBadge dayKey={mmdd} />
      </header>
      <p className="day-theme">
        <Bi text={d.theme} />
      </p>

      <figure className={`verse bi-content ${long ? "is-long" : ""}`}>
        <span className="verse-quote" aria-hidden>
          “
        </span>
        <p className="verse-title">
          <Bi text={d.title} />
        </p>
        <blockquote className="verse-text t-mg" lang="mg">
          {d.verse.mg}
        </blockquote>
        <blockquote className="verse-text t-fr" lang="fr">
          {d.verse.fr}
        </blockquote>
        <figcaption className="verse-ref">
          <Bi text={d.ref} />
        </figcaption>
      </figure>

      <div className="steps">
        <details className="step">
          <summary className="step-row">
            <span className="step-mark">1</span>
            <span className="step-label">
              <b>
                <span className="t-mg">Toriteny</span>
                <span className="t-fr">Méditation</span>
              </b>
              <small>
                <span className="t-mg">
                  {snippet(d.toriteny.mg)} · {minutes(d.toriteny.mg)} min
                </span>
                <span className="t-fr">
                  {snippet(d.toriteny.fr)} · {minutes(d.toriteny.fr)} min
                </span>
              </small>
            </span>
            <span className="step-go">
              <span className="t-mg">Vakio</span>
              <span className="t-fr">Lire</span>
              <IconChevron />
            </span>
          </summary>
          <div className="step-body reading bi-content">
            <div className="t-mg" lang="mg">
              {paragraphs(d.toriteny.mg).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <div className="t-fr" lang="fr">
              {paragraphs(d.toriteny.fr).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </details>

        <details className="step">
          <summary className="step-row">
            <span className="step-mark step-mark-2">2</span>
            <span className="step-label">
              <b>
                <span className="t-mg">Vavaka</span>
                <span className="t-fr">Prière</span>
              </b>
              <small>
                <span className="t-mg">{snippet(d.vavaka.mg)}</span>
                <span className="t-fr">{snippet(d.vavaka.fr)}</span>
              </small>
            </span>
            <span className="step-go">
              <span className="t-mg">Vakio</span>
              <span className="t-fr">Lire</span>
              <IconChevron />
            </span>
          </summary>
          <div className="step-body prayer bi-content">
            <p className="t-mg" lang="mg">
              {d.vavaka.mg}
            </p>
            <p className="t-fr" lang="fr">
              {d.vavaka.fr}
            </p>
          </div>
        </details>

        <div className="step">
          <DoneButton dayKey={mmdd} />
        </div>
      </div>

      <ShareButtons path={`/jour/${mmdd}`} text={{ mg: shareText(d, "mg", mmdd), fr: shareText(d, "fr", mmdd) }} />

      <WeekStrip dayKey={mmdd} />
    </article>
  );
}
