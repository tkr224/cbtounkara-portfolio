import { InView } from "@/components/motion/InView";
import { SplitText } from "@/components/motion/SplitText";

type Props = {
  index: number;
  eyebrow: string;
  title: string;
  intro?: string;
  /** Section sombre (navy) ou claire (cloud). */
  dark?: boolean;
  action?: React.ReactNode;
  id?: string;
};

/** En-tête de section : numéro, étiquette, grand titre animé mot à mot. */
export function SectionHead({ index, eyebrow, title, intro, dark, action, id }: Props) {
  const n = String(index).padStart(2, "0");
  return (
    <InView as="header" className="grid gap-8 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-8">
        <p className={`rv eyebrow flex items-center gap-3 ${dark ? "text-cloud/60" : "text-navy/70"}`}>
          {/* Sur fond clair, le lime est illisible en texte : il reste un repère graphique. */}
          <span aria-hidden="true" className={`block h-2.5 w-2.5 ${dark ? "bg-lime" : "bg-navy"}`} />
          ({n}) — {eyebrow}
        </p>
        <h2
          id={id}
          className="mt-6 font-display text-[clamp(2.5rem,7vw,6.25rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.035em]"
          style={{ fontStretch: "92%" }}
        >
          <SplitText text={title} delay={0.05} />
        </h2>
      </div>
      {(intro || action) && (
        <div className="rv flex flex-col items-start gap-6 lg:col-span-4 lg:items-end lg:text-right" style={{ "--d": "0.25s" } as React.CSSProperties}>
          {intro && <p className={`max-w-sm text-[17px] leading-relaxed ${dark ? "text-cloud/70" : "text-navy/70"}`}>{intro}</p>}
          {action}
        </div>
      )}
    </InView>
  );
}
