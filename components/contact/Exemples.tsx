"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LiveShot } from "@/components/projects/LiveShot";
import { TYPES } from "./choix";

type Type = (typeof TYPES)[number];

/** Un vrai projet pour montrer chaque type de site. Sans projet, un dessin (plus bas). */
const PROJETS: Partial<Record<Type, { slug: string; nom: string; film?: boolean }>> = {
  showcase: { slug: "groupe-nimba", nom: "Groupe Nimba", film: true },
  shop: { slug: "tt-station", nom: "TT Station", film: true },
  landing: { slug: "dropbrief", nom: "Dropbrief" },
  food: { slug: "le-baobab", nom: "Le Baobab", film: true },
  booking: { slug: "pres-dici", nom: "Près d’ici", film: true },
  event: { slug: "fete-des-couleurs", nom: "La Fête des Couleurs", film: true },
  app: { slug: "karan", nom: "KARAN", film: true },
  platform: { slug: "trouvetout224", nom: "TrouveTout224", film: true },
};

const N = "#080808";
const R = "#E1201B";
const G = "#d9dde3";
const lignes = (x: number, y: number, l: number[], pas = 9, c = G) => l.map((w, i) => <rect key={`${x}-${y}-${i}`} x={x} y={y + i * pas} width={w} height="4" rx="2" fill={c} />);

/** Dessins simples, au même format que les captures (320 × 200). */
const DESSINS: Partial<Record<Type, React.ReactNode>> = {
  portfolio: (
    <>
      <rect x="16" y="16" width="58" height="8" rx="4" fill={N} />
      {lignes(246, 18, [22], 9, N)}
      {lignes(276, 18, [28], 9, N)}
      <rect x="16" y="40" width="170" height="144" rx="8" fill="#f2b33d" />
      <circle cx="101" cy="112" r="40" fill={R} />
      <path d="M16 184V150L70 116L186 176V176a8 8 0 0 1-8 8Z" fill={N} />
      <rect x="196" y="40" width="108" height="67" rx="8" fill="#2f6f62" />
      <path d="M196 107V92L232 66L262 90L280 78L304 96V99a8 8 0 0 1-8 8Z" fill="#a9d6c4" />
      <rect x="196" y="117" width="108" height="67" rx="8" fill="#c9d7ff" />
      <circle cx="250" cy="150" r="20" fill="#2B47E0" />
    </>
  ),
  blog: (
    <>
      <rect x="16" y="16" width="44" height="8" rx="4" fill={N} />
      <rect x="16" y="38" width="180" height="92" rx="8" fill="#ffd9c7" />
      <path d="M16 130V104Q60 74 106 100T196 92V122a8 8 0 0 1-8 8Z" fill={R} />
      <rect x="16" y="142" width="150" height="9" rx="4" fill={N} />
      {lignes(16, 160, [172, 128])}
      {[38, 88, 138].map((y, i) => (
        <g key={y}>
          <rect x="210" y={y} width="42" height="40" rx="6" fill={["#c9e6dc", "#c9d7ff", "#ffe39a"][i]} />
          <rect x="260" y={y + 4} width="44" height="6" rx="3" fill={N} />
          {lignes(260, y + 18, [44, 30])}
        </g>
      ))}
    </>
  ),
  charity: (
    <>
      <rect width="320" height="122" fill="#1f7a63" />
      <circle cx="248" cy="62" r="34" fill="#f8cf5b" />
      <path d="M190 122Q220 84 250 122ZM232 122Q264 74 300 122Z" fill="#14513f" />
      <rect x="18" y="34" width="122" height="12" rx="6" fill="#fff" />
      <rect x="18" y="54" width="88" height="12" rx="6" fill="#fff" />
      <rect x="18" y="82" width="70" height="22" rx="8" fill={R} />
      <path d="M53 98c-9-6-9-12-4-12 2 0 4 2 4 3 0-1 2-3 4-3 5 0 5 6-4 12Z" fill="#fff" />
      {[18, 118, 218].map((x) => (
        <g key={x}>
          <rect x={x} y="136" width="84" height="50" rx="8" fill="#eef4f1" />
          <rect x={x + 10} y="148" width="26" height="9" rx="4" fill="#1f7a63" />
          {lignes(x + 10, 166, [60, 40])}
        </g>
      ))}
    </>
  ),
  redesign: (
    <>
      <rect width="160" height="200" fill="#d6d3c4" />
      <rect x="10" y="12" width="140" height="22" fill="#3a5f9e" />
      <rect x="10" y="40" width="34" height="148" fill="#b9c6dc" />
      {lignes(52, 46, [96, 90, 98, 70, 94, 88, 60], 10, "#8c8a7c")}
      <rect x="52" y="124" width="44" height="34" fill="#a8a593" />
      <rect x="102" y="124" width="46" height="34" fill="#a8a593" />
      <rect x="160" width="160" height="200" fill="#fff" />
      <rect x="176" y="18" width="34" height="8" rx="4" fill={N} />
      <rect x="176" y="46" width="112" height="12" rx="6" fill={N} />
      <rect x="176" y="64" width="78" height="12" rx="6" fill={N} />
      <rect x="176" y="88" width="50" height="16" rx="6" fill={R} />
      <rect x="176" y="118" width="128" height="66" rx="10" fill="#c9d7ff" />
      <circle cx="240" cy="151" r="20" fill="#2B47E0" />
      <path d="M160 0V200" stroke={N} strokeWidth="3" />
      <circle cx="160" cy="100" r="15" fill={N} />
      <path d="M154 94L161 100L154 106" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  unknown: (
    <>
      <rect width="320" height="200" fill="#f3f4f6" />
      {[104, 160, 216].map((x, i) => (
        <circle key={x} cx={x} cy="100" r="19" fill={i === 1 ? R : N} />
      ))}
    </>
  ),
};

function Vignette({ type }: { type: Type }) {
  const projet = PROJETS[type];
  if (projet) return <Image src={`/exemples/${projet.slug}.webp`} alt="" fill sizes="(min-width: 640px) 190px, 44vw" className="object-cover object-left-top" />;
  return (
    <svg viewBox="0 0 320 200" className="absolute inset-0 h-full w-full bg-papier" aria-hidden="true">
      {DESSINS[type]}
    </svg>
  );
}

/** Étape 1 : des cartes avec une image. Toucher une carte la choisit, et ouvre l'exemple en grand juste en dessous. */
export function ChoixTypes({ onChoix }: { onChoix: () => void }) {
  const t = useTranslations("contact.form");
  const [ouvert, setOuvert] = useState<{ type: Type; ordre: number } | null>(null);
  const grille = useRef<HTMLDivElement>(null);

  const touche = (type: Type, i: number, coche: boolean) => {
    onChoix();
    if (!coche) return setOuvert((o) => (o?.type === type ? null : o));
    // L'exemple se glisse après la ligne de la carte touchée, quel que soit le nombre de colonnes.
    const colonnes = grille.current ? getComputedStyle(grille.current).gridTemplateColumns.split(" ").length : 2;
    setOuvert({ type, ordre: (Math.floor(i / colonnes) + 1) * colonnes * 2 - 1 });
  };
  const projet = ouvert && PROJETS[ouvert.type];

  return (
    <div ref={grille} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {TYPES.map((type, i) => (
        <label key={type} className="carte-type" style={{ order: i * 2 }}>
          <input type="checkbox" name="types" value={type} onChange={(e) => touche(type, i, e.target.checked)} />
          <span className="cadre">
            <span className="relative block aspect-[16/10] overflow-hidden rounded-t-[12px] bg-encre/5">
              <Vignette type={type} />
              <i aria-hidden="true" className="coche">
                <svg viewBox="0 0 24 24" className="h-4 w-4">
                  <path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </i>
            </span>
            <span className="flex min-h-[3.25rem] items-center px-3 py-2 text-[15px] font-semibold leading-tight sm:text-[16px]">{t(`types.${type}`)}</span>
          </span>
        </label>
      ))}
      {ouvert && (
        <div key={ouvert.type} aria-live="polite" className="exemple col-span-full" style={{ order: ouvert.ordre }}>
          <div className="relative aspect-[16/10] overflow-hidden rounded-[14px] bg-papier">
            {projet ? (
              <LiveShot
                cover={`/projects/2026/${projet.slug}.webp`}
                film={projet.film ? { src: `/projects/2026/${projet.slug}.mp4`, small: `/projects/2026/${projet.slug}-sm.mp4` } : undefined}
                alt={t("ex.see")}
                sizes="(min-width: 1024px) 560px, 90vw"
              />
            ) : (
              <Vignette type={ouvert.type} />
            )}
          </div>
          <div className="px-2 pb-2 pt-4">
            <p className="text-[17px] font-semibold leading-snug">{t(`ex.about.${ouvert.type}`)}</p>
            <div className="mt-2 flex min-h-[44px] flex-wrap items-center justify-between gap-x-5 text-[15px]">
              {projet ? (
                <Link href={`/realisations/${projet.slug}`} target="_blank" className="inline-flex min-h-[44px] items-center font-semibold underline decoration-rouge decoration-2 underline-offset-4">
                  {t("ex.more")} : {projet.nom}
                </Link>
              ) : (
                ouvert.type !== "unknown" && <span className="text-encre/65">{t("ex.drawing")}</span>
              )}
              <button type="button" onClick={() => setOuvert(null)} className="ml-auto inline-flex min-h-[44px] items-center text-encre/70 underline-offset-4 hover:underline">
                {t("ex.close")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
