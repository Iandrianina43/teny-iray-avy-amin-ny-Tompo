import type { Metadata } from "next";
import { NotifyButton } from "@/components/NotifyButton";
import { DownloadAll } from "@/components/OfflineTools";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { IconMore, IconShare } from "@/components/Icons";

export const metadata: Metadata = { title: "Fikirakirana · Réglages" };

export default function SettingsPage() {
  return (
    <>
      <h1 className="page-title">
        <span className="t-mg">Fikirakirana</span>
        <span className="t-fr">Réglages</span>
      </h1>

      <h2 className="section-title">
        <span className="t-mg">Fampahatsiahivana</span>
        <span className="t-fr">Notifications</span>
      </h2>
      <NotifyButton />

      <h2 className="section-title">
        <span className="t-mg">Tsy misy internet</span>
        <span className="t-fr">Hors ligne</span>
      </h2>
      <div className="panel">
        <p className="hint" style={{ marginBottom: 12 }}>
          <span className="t-mg">
            Ny andro anio sy ny 30 andro manaraka dia azo vakiana na tsy misy internet aza. Raha tianao ho azo vakiana
            ny taona manontolo, tsindrio eto ambany (eo amin&apos;ny 3 Mo eo ho eo).
          </span>
          <span className="t-fr">
            Le jour actuel et les 30 jours suivants sont lisibles sans Internet. Pour avoir toute l&apos;année hors
            ligne, touchez le bouton ci-dessous (environ 3 Mo).
          </span>
        </p>
        <DownloadAll />
      </div>

      <h2 className="section-title">
        <span className="t-mg">Endrika</span>
        <span className="t-fr">Affichage</span>
      </h2>
      <ThemeSwitch />

      <h2 className="section-title">
        <span className="t-mg">Apetraho amin&apos;ny finday</span>
        <span className="t-fr">Installer sur le téléphone</span>
      </h2>
      <div className="panel">
        <p className="hint">
          <strong>Android (Chrome) :</strong>{" "}
          <span className="t-mg">menu <IconMore className="inline-icon" /> avy eo « Ajouter à l&apos;écran d&apos;accueil » na « Installer l&apos;application ».</span>
          <span className="t-fr">menu <IconMore className="inline-icon" /> puis « Ajouter à l&apos;écran d&apos;accueil » ou « Installer l&apos;application ».</span>
        </p>
        <p className="hint" style={{ marginTop: 8 }}>
          <strong>iPhone (Safari) :</strong>{" "}
          <span className="t-mg">bokotra « Partager » <IconShare className="inline-icon" /> avy eo « Sur l&apos;écran d&apos;accueil ».</span>
          <span className="t-fr">bouton « Partager » <IconShare className="inline-icon" /> puis « Sur l&apos;écran d&apos;accueil ».</span>
        </p>
      </div>

      <p className="footnote">
        <span className="t-mg">
          Andinin-teny : Baiboly Malagasy (1865) sy Louis Segond (1910), samy tsy voafehin&apos;ny zon&apos;ny mpanoratra
          intsony (domaine public).
        </span>
        <span className="t-fr">
          Versets : Baiboly Malagasy (1865) et Louis Segond (1910), tous deux dans le domaine public.
        </span>
      </p>
    </>
  );
}
