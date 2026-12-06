// Affiche un texte bilingue. La langue visible est choisie par CSS
// selon <html data-lang="mg|fr|both"> (aucun clignotement, compatible SSG).
import type { Bi as BiText } from "@/lib/devotions";
import type { ElementType, ReactNode } from "react";

type Props = {
  text: BiText;
  as?: ElementType;
  className?: string;
};

export function Bi({ text, as: Tag = "span", className = "" }: Props) {
  return (
    <>
      <Tag className={`t-mg ${className}`} lang="mg">
        {text.mg}
      </Tag>
      <Tag className={`t-fr ${className}`} lang="fr">
        {text.fr}
      </Tag>
    </>
  );
}

/** Variante pour du contenu JSX différent par langue */
export function BiNode({ mg, fr, as: Tag = "span", className = "" }: {
  mg: ReactNode;
  fr: ReactNode;
  as?: ElementType;
  className?: string;
}) {
  return (
    <>
      <Tag className={`t-mg ${className}`} lang="mg">{mg}</Tag>
      <Tag className={`t-fr ${className}`} lang="fr">{fr}</Tag>
    </>
  );
}
