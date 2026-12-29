"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { EMAIL, WHATSAPP_LINK } from "@/lib/site";
import { Apercu, type Besoin, type Reponses } from "./Apercu";
import { DEJA, DELAIS, EN_PLUS, GROUPES, MOUVEMENTS, PAGES, STYLES } from "./choix";
import { ChoixTypes } from "./Exemples";

/** Le formulaire est blanc dans une page noire : on fixe la bordure. */
const LIGNE = "btn-line !border-encre/30 hover:!bg-encre hover:!text-papier";
const ETAPES = 4;

type Voie = "whatsapp" | "email";
type Pret = { voie: Voie; sujet: string; texte: string };

const lien = ({ sujet, texte }: Pret, voie: Voie) =>
  voie === "whatsapp" ? `${WHATSAPP_LINK}?text=${encodeURIComponent(texte)}` : `mailto:${EMAIL}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(texte)}`;

/**
 * Quatre petites étapes à toucher du doigt. Le message s'écrit tout seul, et le
 * visiteur l'envoie depuis son WhatsApp ou sa messagerie. Rien ne passe par le site.
 */
export function ContactForm() {
  const t = useTranslations("contact.form");
  const [etape, setEtape] = useState(0);
  const [manque, setManque] = useState(false);
  const [vu, setVu] = useState<Reponses>({ besoins: [], style: "", mouvement: "", pages: "" });
  const [pret, setPret] = useState<Pret | null>(null);
  const haut = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  // Les clés viennent de choix.ts : toutes existent dans messages/*.json.
  const dit = (cle: string) => t(cle as Parameters<typeof t>[0]);

  /** Le mini-site suit les réponses. Pour le style, c'est le dernier coché qui compte. */
  const suis = (event: React.FormEvent<HTMLFormElement>) => {
    const e = event.target as HTMLInputElement;
    if (!["needs", "styles", "motions", "pageCounts"].includes(e.name)) return;
    const data = new FormData(event.currentTarget);
    const styles = data.getAll("styles").map(String);
    setVu((v) => ({
      besoins: data.getAll("needs") as Besoin[],
      style: e.name === "styles" && e.checked ? e.value : styles.includes(v.style) ? v.style : (styles[styles.length - 1] ?? ""),
      mouvement: String(data.get("motions") ?? ""),
      pages: String(data.get("pageCounts") ?? ""),
    }));
  };

  const remonte = () =>
    requestAnimationFrame(() => {
      haut.current?.focus({ preventScroll: true });
      const y = haut.current?.getBoundingClientRect().top ?? 0;
      if (y < 60 || y > window.innerHeight * 0.6) haut.current?.scrollIntoView({ block: "start" });
    });
  const va = (n: number) => {
    if (n > 0 && !new FormData(form.current!).has("types")) {
      setManque(true);
      setEtape(0);
      return remonte();
    }
    setManque(false);
    setEtape(n);
    remonte();
  };

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (etape < ETAPES - 1) return va(etape + 1); // touche Entrée au milieu du formulaire
    const bouton = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const voie: Voie = bouton?.value === "email" ? "email" : "whatsapp";
    const data = new FormData(event.currentTarget);
    const lu = (cle: string) => String(data.get(cle) ?? "").trim();
    const choisi = (nom: string, famille = nom) =>
      data
        .getAll(nom)
        .map((v) => dit(`${famille}.${v}`))
        .join(", ");
    const ligne = (cle: string, valeur: string) => valeur && `${dit(`msg.${cle}`)} : ${valeur}`;
    const types = choisi("types");
    const texte = [
      `${t("msg.hello", { name: lu("name") })}\n`,
      ligne("type", types),
      ligne("activity", lu("activity")),
      ligne("city", lu("city")),
      ligne("needs", choisi("needs")),
      ligne("pages", choisi("pageCounts")),
      ligne("style", choisi("styles")),
      ligne("motion", choisi("motions")),
      ligne("like", lu("like")),
      ligne("have", choisi("haves")),
      ligne("extra", choisi("extras")),
      ligne("when", choisi("delays")),
      ligne("budget", lu("budget")),
      lu("message") && `\n${lu("message")}`,
    ]
      .filter(Boolean)
      .join("\n");
    const suite: Pret = { voie, sujet: `${types} : ${lu("name")}`, texte };
    setPret(suite);
    if (voie === "whatsapp") window.open(lien(suite, voie), "_blank", "noopener");
    else window.location.href = lien(suite, voie);
    remonte();
  }

  const question = (cle: string, plusieurs?: boolean) => (
    <legend className="mb-4 block text-[clamp(1.25rem,1.7vw,1.5rem)] font-bold leading-tight tracking-[-0.015em]">
      {dit(cle)}
      {plusieurs && <small className="mt-1 block text-[15px] font-normal tracking-normal text-encre/65">{t("many")}</small>}
    </legend>
  );
  const choix = (nom: string, valeurs: readonly string[], unique?: boolean) => (
    <div className="flex flex-wrap gap-2.5">
      {valeurs.map((v) => (
        <label key={v} className="choix">
          <input type={unique ? "radio" : "checkbox"} name={nom} value={v} />
          <span>{dit(`${nom}.${v}`)}</span>
        </label>
      ))}
    </div>
  );
  const champ =
    "w-full rounded-[14px] border-2 border-encre/15 bg-transparent px-4 py-3 text-[17px] text-encre outline-none transition-colors placeholder:text-encre/45 focus:border-encre";
  const texte = (nom: string, options: { requis?: boolean; auto?: string; max?: number; mode?: "url" } = {}) => (
    <label className="block">
      <span className="mb-2 block text-[16px] font-semibold">
        {dit(nom)} {!options.requis && <small className="text-[15px] font-normal text-encre/65">{t("optional")}</small>}
      </span>
      <input name={nom} required={options.requis} autoComplete={options.auto ?? "off"} inputMode={options.mode} maxLength={options.max ?? 120} className={champ} placeholder={dit(`${nom}Ph`)} />
    </label>
  );
  // Les étapes restent dans la page : revenir en arrière retrouve toutes les réponses.
  const page = (n: number, contenu: React.ReactNode) => (
    <div hidden={etape !== n} className="etape space-y-9">
      {contenu}
    </div>
  );

  return (
    <div ref={haut} tabIndex={-1} className="scroll-mt-[calc(var(--nav-h)+1.5rem)] outline-none">
      {pret && (
        <div role="status">
          <p className="font-display text-[clamp(1.6rem,3vw,2.25rem)] font-bold leading-tight tracking-[-0.02em]">{t("successTitle")}</p>
          <p className="mt-3 text-[16px] leading-relaxed text-encre/75">{t(pret.voie === "whatsapp" ? "successWhatsapp" : "successEmail")}</p>
          <p className="mt-6 whitespace-pre-line break-words rounded-[18px] bg-encre/5 p-5 text-[16px] leading-relaxed">{pret.texte}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href={lien(pret, "whatsapp")} target="_blank" rel="noopener noreferrer" className={pret.voie === "whatsapp" ? "btn-rouge" : LIGNE}>
              {t("openWhatsapp")}
            </a>
            <a href={lien(pret, "email")} className={pret.voie === "email" ? "btn-rouge" : LIGNE}>
              {t("openEmail")}
            </a>
            <button type="button" onClick={() => setPret(null)} className={LIGNE}>
              {t("again")}
            </button>
          </div>
        </div>
      )}

      <form ref={form} onSubmit={onSubmit} onChange={suis} hidden={!!pret} noValidate={etape < ETAPES - 1}>
        {/* Les points avancent avec le visiteur. */}
        <div className="mb-8 flex items-center gap-4" role="group" aria-label={t("progress", { n: etape + 1, total: ETAPES })}>
          <span aria-hidden="true" className="flex items-center gap-2">
            {Array.from({ length: ETAPES }, (_, i) => (
              <i key={i} className="pas" data-pas={i < etape ? "fait" : i === etape ? "ici" : "apres"} />
            ))}
          </span>
          <span aria-live="polite" className="text-[15px] text-encre/70">
            {t("progress", { n: etape + 1, total: ETAPES })}
          </span>
        </div>

        {page(
          0,
          <fieldset aria-describedby={manque ? "manque" : undefined}>
            {question("type", true)}
            <ChoixTypes onChoix={() => setManque(false)} />
            {manque && (
              <p id="manque" role="alert" className="mt-4 text-[16px] font-semibold text-rouge">
                {t("typeError")}
              </p>
            )}
          </fieldset>,
        )}

        {(etape === 1 || etape === 2) && <Apercu {...vu} />}

        {page(
          1,
          <fieldset>
            {question("need", true)}
            <div className="space-y-7">
              {GROUPES.map((g) => (
                <div key={g.cle} role="group" aria-label={dit(`groups.${g.cle}`)}>
                  <p className="mb-3 text-[16px] font-semibold">{dit(`groups.${g.cle}`)}</p>
                  {choix("needs", g.choix)}
                </div>
              ))}
            </div>
          </fieldset>,
        )}

        {page(
          2,
          <>
            <fieldset>
              {question("style", true)}
              {choix("styles", STYLES)}
            </fieldset>
            <fieldset>
              {question("motion")}
              {choix("motions", MOUVEMENTS, true)}
            </fieldset>
            <fieldset>
              {question("pages")}
              {choix("pageCounts", PAGES, true)}
            </fieldset>
            {texte("like", { mode: "url", max: 200 })}
          </>,
        )}

        {page(
          3,
          <>
            <fieldset>
              {question("have", true)}
              {choix("haves", DEJA)}
            </fieldset>
            <fieldset>
              {question("extra", true)}
              {choix("extras", EN_PLUS)}
            </fieldset>
            <fieldset>
              {question("when")}
              {choix("delays", DELAIS, true)}
            </fieldset>
            <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
              {texte("name", { requis: true, auto: "name", max: 80 })}
              {texte("activity", { auto: "organization" })}
              {texte("city", { auto: "address-level2", max: 80 })}
              {texte("budget", { max: 80 })}
              <label className="block sm:col-span-2">
                <span className="mb-2 block text-[16px] font-semibold">
                  {t("message")} <small className="text-[15px] font-normal text-encre/65">{t("optional")}</small>
                </span>
                <textarea name="message" rows={3} maxLength={1000} className={`${champ} resize-y`} placeholder={t("messagePh")} />
              </label>
            </div>
          </>,
        )}

        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {/* `key` : sans elle, un double appui sur « Continuer » enverrait le formulaire. */}
          {etape < ETAPES - 1 ? (
            <button key="suite" type="button" onClick={() => va(etape + 1)} className="btn-rouge">
              {t("next")}
            </button>
          ) : (
            <>
              <button key="whatsapp" type="submit" value="whatsapp" className="btn-rouge">
                {t("submitWhatsapp")}
              </button>
              <button key="email" type="submit" value="email" className={LIGNE}>
                {t("submitEmail")}
              </button>
            </>
          )}
          {etape > 0 && (
            <button key="retour" type="button" onClick={() => va(etape - 1)} className={LIGNE}>
              {t("back")}
            </button>
          )}
        </div>
        {etape === ETAPES - 1 && <p className="mt-4 text-[15px] leading-relaxed text-encre/70">{t("privacy")}</p>}
      </form>
    </div>
  );
}
