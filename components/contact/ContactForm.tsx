"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { EMAIL } from "@/lib/site";

const TYPES = ["landing", "portfolio", "showcase", "shop", "app", "platform", "other"] as const;
const BUDGETS = ["lt1", "b1to3", "b3to8", "gt8", "unknown"] as const;

type Status = "idle" | "success";

/** Le formulaire prépare un e-mail dans la messagerie du visiteur. */
export function ContactForm() {
  const t = useTranslations("contact.form");
  const [status, setStatus] = useState<Status>("idle");
  const successRef = useRef<HTMLDivElement>(null);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const choice = (key: string) => form.querySelector<HTMLSelectElement>(`[name=${key}]`)?.selectedOptions[0]?.textContent ?? "";

    const subject = `${choice("type")} : ${value("name")}`;
    const body = `${value("message")}\n\n${t("budget")} : ${choice("budget")}\n${value("name")}\n${value("email")}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus("success");
    requestAnimationFrame(() => successRef.current?.focus());
  }

  if (status === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="theme-dark bg-navy p-8 text-cloud outline-none md:p-12">
        <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center bg-lime text-[22px] font-bold text-navy">
          ✓
        </span>
        <p className="mt-8 font-display text-[clamp(2rem,4vw,3.25rem)] font-black uppercase leading-[0.9] tracking-[-0.03em]" style={{ fontStretch: "85%" }}>
          {t("successTitle")}
        </p>
        <p className="mt-4 max-w-md text-[17px] leading-relaxed text-cloud/80">{t("successText", { email: EMAIL })}</p>
        <button type="button" onClick={() => setStatus("idle")} className="btn-line mt-8">
          {t("again")}
        </button>
      </div>
    );
  }

  const label = "eyebrow mb-3 block text-navy/75";
  const field =
    "w-full border-0 border-b-2 border-navy/25 bg-transparent px-0 py-3 text-[18px] text-navy outline-none transition-colors placeholder:text-navy/45 focus:border-navy";

  return (
    <form onSubmit={onSubmit} className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
      <label className="block">
        <span className={label}>{t("name")}</span>
        <input name="name" required autoComplete="name" maxLength={120} className={field} placeholder={t("namePh")} />
      </label>
      <label className="block">
        <span className={label}>{t("email")}</span>
        <input name="email" type="email" required autoComplete="email" maxLength={160} className={field} placeholder={t("emailPh")} />
      </label>

      <label className="block">
        <span className={label}>{t("type")}</span>
        <Select name="type" placeholder={t("typePh")} className={field}>
          {TYPES.map((key) => (
            <option key={key} value={key}>
              {t(`types.${key}`)}
            </option>
          ))}
        </Select>
      </label>
      <label className="block">
        <span className={label}>{t("budget")}</span>
        <Select name="budget" placeholder={t("budgetPh")} className={field}>
          {BUDGETS.map((key) => (
            <option key={key} value={key}>
              {t(`budgets.${key}`)}
            </option>
          ))}
        </Select>
      </label>

      <label className="block sm:col-span-2">
        <span className={label}>{t("message")}</span>
        <textarea name="message" required rows={5} maxLength={5000} className={`${field} resize-y`} placeholder={t("messagePh")} />
      </label>

      <div className="flex flex-col gap-5 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[14px] text-navy/70">{t("privacy")}</p>
        <button type="submit" className="btn-navy">
          {t("submit")} <span aria-hidden="true" className="btn-arrow">→</span>
        </button>
      </div>
    </form>
  );
}

function Select({ name, placeholder, className, children }: { name: string; placeholder: string; className: string; children: React.ReactNode }) {
  return (
    <span className="relative block">
      <select name={name} required defaultValue="" className={`${className} cursor-pointer appearance-none pr-8`}>
        <option value="" disabled>
          {placeholder}
        </option>
        {children}
      </select>
      <svg aria-hidden="true" width="12" height="8" viewBox="0 0 12 8" className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-navy">
        <path d="m1 1.5 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    </span>
  );
}
