"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { EMAIL, WHATSAPP_LINK } from "@/lib/site";

const TYPES = ["showcase", "shop", "app", "redesign", "unknown"] as const;
const BESOINS = ["photos", "reviews", "quote", "booking", "payment", "contact", "languages", "logo"] as const;
const DELAIS = ["asap", "month", "relaxed"] as const;

/** Le formulaire est blanc dans une page noire : on fixe la bordure. */
const LIGNE = "btn-line !border-encre/30 hover:!bg-encre hover:!text-papier";

type Voie = "whatsapp" | "email";

const lien = (voie: Voie, sujet: string, texte: string) =>
  voie === "whatsapp" ? `${WHATSAPP_LINK}?text=${encodeURIComponent(texte)}` : `mailto:${EMAIL}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(texte)}`;

/**
 * Le visiteur coche ce qu'il veut, le message s'écrit tout seul, et il l'envoie
 * depuis son WhatsApp ou sa messagerie. Rien ne passe par le site.
 */
export function ContactForm() {
  const t = useTranslations("contact.form");
  const [pret, setPret] = useState<{ voie: Voie; sujet: string; texte: string } | null>(null);
  const bilan = useRef<HTMLDivElement>(null);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const bouton = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const voie: Voie = bouton?.value === "email" ? "email" : "whatsapp";
    const data = new FormData(event.currentTarget);
    const lu = (cle: string) => String(data.get(cle) ?? "").trim();
    const type = t(`types.${lu("type") as (typeof TYPES)[number]}`);
    const besoins = data.getAll("besoins").map((b) => t(`needs.${b as (typeof BESOINS)[number]}`));
    const delai = lu("delai");
    const texte = [
      `${t("msg.hello", { name: lu("name") })}\n`,
      `${t("msg.type")} : ${type}`,
      lu("activity") && `${t("msg.activity")} : ${lu("activity")}`,
      besoins.length && `${t("msg.needs")} : ${besoins.join(", ")}`,
      delai && `${t("msg.when")} : ${t(`delays.${delai as (typeof DELAIS)[number]}`)}`,
      lu("budget") && `${t("msg.budget")} : ${lu("budget")}`,
      lu("message") && `\n${lu("message")}`,
    ]
      .filter(Boolean)
      .join("\n");
    const suite = { voie, sujet: `${type} : ${lu("name")}`, texte };
    setPret(suite);
    if (voie === "whatsapp") window.open(lien(voie, suite.sujet, texte), "_blank", "noopener");
    else window.location.href = lien(voie, suite.sujet, texte);
    requestAnimationFrame(() => {
      bilan.current?.focus({ preventScroll: true });
      bilan.current?.scrollIntoView({ block: "start" });
    });
  }

  const legende = "mb-4 block text-[18px] font-semibold text-encre";
  const champ =
    "w-full rounded-[14px] border-2 border-encre/15 bg-transparent px-4 py-3 text-[17px] text-encre outline-none transition-colors placeholder:text-encre/45 focus:border-encre";
  const choix = "choix";

  return (
    <>
      {pret && (
        <div ref={bilan} tabIndex={-1} role="status" className="scroll-mt-[calc(var(--nav-h)+2.5rem)] outline-none">
          <p className="font-display text-[clamp(1.6rem,3vw,2.25rem)] font-bold leading-tight tracking-[-0.02em]">{t("successTitle")}</p>
          <p className="mt-3 text-[16px] leading-relaxed text-encre/75">{t(pret.voie === "whatsapp" ? "successWhatsapp" : "successEmail")}</p>
          <p className="mt-6 whitespace-pre-line break-words rounded-[18px] bg-encre/5 p-5 text-[16px] leading-relaxed">{pret.texte}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href={lien("whatsapp", pret.sujet, pret.texte)} target="_blank" rel="noopener noreferrer" className={pret.voie === "whatsapp" ? "btn-rouge" : LIGNE}>
              {t("openWhatsapp")}
            </a>
            <a href={lien("email", pret.sujet, pret.texte)} className={pret.voie === "email" ? "btn-rouge" : LIGNE}>
              {t("openEmail")}
            </a>
            <button type="button" onClick={() => setPret(null)} className={LIGNE}>
              {t("again")}
            </button>
          </div>
        </div>
      )}
      {/* Le formulaire reste en place : « Modifier » retrouve toutes les réponses. */}
      <form onSubmit={onSubmit} hidden={!!pret} className="space-y-9">
        <fieldset>
          <legend className={legende}>{t("type")}</legend>
          <div className="flex flex-wrap gap-2.5">
            {TYPES.map((k) => (
              <label key={k} className={choix}>
                <input type="radio" name="type" value={k} required />
                <span>{t(`types.${k}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className={legende}>
            {t("need")} <small className="text-[15px] font-normal text-encre/65">{t("needHint")}</small>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {BESOINS.map((k) => (
              <label key={k} className={choix}>
                <input type="checkbox" name="besoins" value={k} />
                <span>{t(`needs.${k}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className={legende}>{t("when")}</legend>
          <div className="flex flex-wrap gap-2.5">
            {DELAIS.map((k) => (
              <label key={k} className={choix}>
                <input type="radio" name="delai" value={k} />
                <span>{t(`delays.${k}`)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-[16px] font-semibold">{t("name")}</span>
            <input name="name" required autoComplete="name" maxLength={80} className={champ} placeholder={t("namePh")} />
          </label>
          <label className="block">
            <span className="mb-2 block text-[16px] font-semibold">{t("activity")}</span>
            <input name="activity" autoComplete="organization" maxLength={120} className={champ} placeholder={t("activityPh")} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-[16px] font-semibold">
              {t("budget")} <small className="text-[15px] font-normal text-encre/65">{t("optional")}</small>
            </span>
            <input name="budget" maxLength={80} className={champ} placeholder={t("budgetPh")} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-[16px] font-semibold">
              {t("message")} <small className="text-[15px] font-normal text-encre/65">{t("optional")}</small>
            </span>
            <textarea name="message" rows={3} maxLength={1200} className={`${champ} resize-y`} placeholder={t("messagePh")} />
          </label>
        </div>

        <div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="submit" value="whatsapp" className="btn-rouge">
              {t("submitWhatsapp")}
            </button>
            <button type="submit" value="email" className={LIGNE}>
              {t("submitEmail")}
            </button>
          </div>
          <p className="mt-4 text-[15px] leading-relaxed text-encre/70">{t("privacy")}</p>
        </div>
      </form>
    </>
  );
}
