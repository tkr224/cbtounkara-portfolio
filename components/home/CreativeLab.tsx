import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { LAB_ITEMS, LAB_SLOT_HINTS, LAB_SLOTS, type LabCategory, type LabItem } from "@/data/lab";
import { SectionHead } from "./SectionHead";
import { LabTrack } from "./LabTrack";

/* Spécimens : chacun sa taille, son décalage vertical et sa légère inclinaison. */
const SPECIMENS = [
  { size: "lg:w-[34vw] lg:h-[52vh]", shift: "lg:mt-0", tilt: "lg:rotate-[-1.5deg]" },
  { size: "lg:w-[22vw] lg:h-[40vh]", shift: "lg:mt-[16vh]", tilt: "lg:rotate-[2deg]" },
  { size: "lg:w-[30vw] lg:h-[58vh]", shift: "lg:mt-[4vh]", tilt: "lg:rotate-[-0.5deg]" },
  { size: "lg:w-[20vw] lg:h-[34vh]", shift: "lg:mt-[22vh]", tilt: "lg:rotate-[1deg]" },
  { size: "lg:w-[28vw] lg:h-[46vh]", shift: "lg:mt-[8vh]", tilt: "lg:rotate-[-2deg]" },
  { size: "lg:w-[24vw] lg:h-[50vh]", shift: "lg:mt-[12vh]", tilt: "lg:rotate-[1.5deg]" },
];

const CATEGORY_ORDER: LabCategory[] = ["3d", "motion", "interface", "prototype", "personal"];

export async function CreativeLab({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "lab" });
  const category = (c: LabCategory) => t(`categories.${c}`);

  const slots: (LabItem | null)[] = [...LAB_ITEMS, ...Array(Math.max(0, LAB_SLOTS - LAB_ITEMS.length)).fill(null)];
  const marquee = CATEGORY_ORDER.map(category);

  return (
    <section data-nav="dark" aria-labelledby="lab-title" className="theme-dark bg-dots relative overflow-hidden border-t border-cloud/10 bg-navy pb-24 text-cloud md:pb-32">
      {/* Bandeau qui défile : les terrains de jeu du Lab. */}
      <div aria-hidden="true" className="overflow-hidden border-b border-cloud/10 py-4">
        <div className="marquee-track flex w-max">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {[...marquee, ...marquee].map((word, i) => (
                <span key={i} className="flex items-center font-display text-[clamp(1.25rem,2.4vw,2rem)] font-extrabold uppercase tracking-[-0.01em] text-cloud/80" style={{ fontStretch: "85%" }}>
                  <span className="px-6">{word}</span>
                  <span className="block h-2 w-2 bg-lime" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="container-x pt-24 md:pt-32">
        <SectionHead index={5} eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} id="lab-title" dark />

      </div>

      <div className="mt-14 md:mt-20">
        <LabTrack label={t("title")}>
          {slots.map((item, i) => {
            const spec = SPECIMENS[i % SPECIMENS.length];
            return (
              <li key={i} className={`lab-specimen relative ${spec.size} ${spec.shift} ${spec.tilt}`}>
                {item ? (
                  <LabCard item={item} index={i} title={item.title[locale]} categoryLabel={category(item.category)} openLabel={t("open")} />
                ) : (
                  <EmptySlot index={i} hint={category(LAB_SLOT_HINTS[i % LAB_SLOT_HINTS.length])} empty={t("empty")} soon={t("soon")} />
                )}
              </li>
            );
          })}
        </LabTrack>
      </div>
    </section>
  );
}

const lab = (i: number) => `LAB/${String(i + 1).padStart(2, "0")}`;

function Corners() {
  const base = "lab-corner absolute h-3 w-3 border-lime";
  return (
    <span aria-hidden="true">
      <span className={`${base} left-3 top-3 origin-top-left border-l border-t`} />
      <span className={`${base} right-3 top-3 origin-top-right border-r border-t`} />
      <span className={`${base} bottom-3 left-3 origin-bottom-left border-b border-l`} />
      <span className={`${base} bottom-3 right-3 origin-bottom-right border-b border-r`} />
    </span>
  );
}

/** Emplacement vide, prêt à recevoir une expérimentation. */
function EmptySlot({ index, hint, empty, soon }: { index: number; hint: string; empty: string; soon: string }) {
  return (
    <div className="lab-slot absolute inset-0 flex flex-col justify-between border border-dashed border-cloud/20 p-6 sm:p-7">
      <Corners />
      <div className="flex items-start justify-between gap-4">
        <span className="eyebrow text-cloud/60">{lab(index)}</span>
        <span className="eyebrow text-cloud/60">{hint}</span>
      </div>
      <div>
        <p className="font-display text-[clamp(1.5rem,2.6vw,2.25rem)] font-extrabold uppercase leading-none tracking-[-0.02em] text-cloud/40" style={{ fontStretch: "85%" }}>
          {empty}
        </p>
        <p className="eyebrow mt-3 text-cloud/60">{soon}</p>
      </div>
    </div>
  );
}

/** Expérimentation publiée (image ou courte vidéo). */
function LabCard({ item, index, title, categoryLabel, openLabel }: { item: LabItem; index: number; title: string; categoryLabel: string; openLabel: string }) {
  const isVideo = /\.(mp4|webm)$/i.test(item.media);
  const content = (
    <>
      {isVideo ? (
        <video src={item.media} muted loop playsInline autoPlay className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <Image src={item.media} alt="" fill sizes="(min-width: 1024px) 60vw, 92vw" className="tile-img object-cover" />
      )}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-navy/90 to-transparent p-6 pt-16">
        <div>
          <p className="eyebrow text-cloud/70">
            {lab(index)} · {categoryLabel}
          </p>
          <p className="mt-2 font-display text-[22px] font-bold uppercase leading-tight">{title}</p>
        </div>
        {item.url && <span className="eyebrow text-lime">{openLabel} ↗</span>}
      </div>
    </>
  );
  const className = "tile group absolute inset-0 overflow-hidden bg-navy";
  return item.url ? (
    <a href={item.url} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}
