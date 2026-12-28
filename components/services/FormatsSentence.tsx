"use client";

import { useState } from "react";

export type FormatItem = { key: string; title: string; text: string; plans: { id: string; name: string }[] };

type Props = { lead: string; sep: string; last: string; items: FormatItem[]; plansLabel: string };

/**
 * « Je construis des SITES VITRINES, des BOUTIQUES EN LIGNE… » : une phrase
 * géante dont chaque terme est un bouton qui affiche sa description.
 */
export function FormatsSentence({ lead, sep, last, items, plansLabel }: Props) {
  const [active, setActive] = useState(0);
  const current = items[active];

  return (
    <div>
      <p
        className="font-display text-[clamp(2rem,5.6vw,5.75rem)] font-bold leading-[1.02] tracking-[-0.035em] text-papier/45"
       
      >
        {lead}{" "}
        {items.map((item, i) => (
          <span key={item.key}>
            {/* Bouton en ligne : le texte de la phrase reste fluide. */}
            <span
              role="button"
              tabIndex={0}
              aria-expanded={active === i}
              aria-controls="format-detail"
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setActive(i);
                }
              }}
              className={`cursor-pointer transition-colors duration-300 [box-decoration-break:clone] ${
                active === i ? "text-rouge" : "text-papier underline decoration-papier/30 decoration-[0.06em] underline-offset-[0.12em] hover:text-rouge"
              }`}
            >
              {item.title}
            </span>
            {i < items.length - 2 ? `${sep} ` : i === items.length - 2 ? `${last} ` : "."}
          </span>
        ))}
      </p>

      <div id="format-detail" aria-live="polite" className="mt-10 grid gap-6 border-t border-papier/20 pt-6 md:grid-cols-12">
        <p className="eyebrow text-papier/70 md:col-span-3">
          {String(active + 1).padStart(2, "0")} / {current.title}
        </p>
        <div className="md:col-span-9">
          <p className="max-w-2xl text-[clamp(1.05rem,1.5vw,1.3rem)] leading-relaxed text-papier/85">{current.text}</p>
          <p className="eyebrow mt-5 text-papier/65">{plansLabel}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {current.plans.map((plan) => (
              <li key={plan.id}>
                <a
                  href={`#plan-${plan.id}`}
                  data-no-transition
                  className="inline-flex min-h-[32px] items-center border border-papier/25 px-2.5 text-[13px] font-medium text-papier/85 transition-colors hover:border-rouge hover:text-rouge"
                >
                  {plan.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
