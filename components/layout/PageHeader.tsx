import { SplitText } from "@/components/motion/SplitText";

type Props = {
  eyebrow: string;
  title: string;
  intro: string;
  /** Petite information à droite de l'étiquette (ex. « 9 projets »). */
  aside?: string;
  children?: React.ReactNode;
};

/**
 * En-tête encre des pages intérieures : titre très grand, point rouge, introduction.
 * Animé au chargement en CSS (pas d'attente du JS) pour s'afficher au plus vite.
 */
export function PageHeader({ eyebrow, title, intro, aside, children }: Props) {
  return (
    <header className="theme-dark relative overflow-hidden bg-encre text-papier">
      <div className="container-x pb-14 pt-16 md:pb-20 md:pt-24">
        <div className="hero-fade flex items-center justify-between gap-6 text-papier/70" style={{ "--d": "-0.3s" } as React.CSSProperties}>
          <p className="eyebrow flex items-center gap-3">
            <span aria-hidden="true" className="block h-2.5 w-2.5 bg-rouge" />
            {eyebrow}
          </p>
          {aside && <p className="eyebrow">{aside}</p>}
        </div>
        <h1
          className="mt-10 font-display text-[clamp(2.5rem,10vw,10rem)] font-bold leading-[1] tracking-[-0.03em] [overflow-wrap:anywhere]"
         
        >
          {/* Le point final devient le point rouge de la signature. */}
          <SplitText text={title.replace(/\.$/, "")} after={<span className="text-rouge">.</span>} onLoad />
        </h1>
        <div className="mt-10 grid gap-8 border-t border-papier/15 pt-8 md:grid-cols-12 md:items-end">
          <p className="hero-fade text-[clamp(1.125rem,1.6vw,1.375rem)] leading-snug text-papier/85 md:col-span-7" style={{ "--d": "-0.1s" } as React.CSSProperties}>
            {intro}
          </p>
          {children && (
            <div className="hero-fade md:col-span-5 md:flex md:justify-end" style={{ "--d": "0s" } as React.CSSProperties}>
              {children}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
