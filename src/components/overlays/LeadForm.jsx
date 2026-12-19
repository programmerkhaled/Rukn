"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { gsap } from "@/lib/gsap";
import { collections, projects } from "@/lib/collections";
import { siteConfig } from "@/config/site";

// Interest form fields, validation and submit (AGENTS.md §5.8). Used in the side panel
// (LeadOverlay) and inline on the contact page; idPrefix keeps ids unique when both exist.
// Demo only: nothing is sent to a server. With "WhatsApp" chosen, a prefilled chat opens.
// ---- Tweakable values ----
const FAKE_SEND = 0.7; // s, demo "sending" state

const BUDGETS = ["lt1", "1to2", "2to4", "gt4"];

// Latin digits only, without the country code or a leading 0 (05… → 5…).
const normalizePhone = (value) =>
  value
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x0660)
    .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x06f0)
    .replace(/\D/g, "")
    .replace(/^(00)?966/, "")
    .replace(/^0/, "");

// pairSelects: budget and project side by side (wide layouts); the panel keeps them stacked.
export function LeadForm({ idPrefix = "lead", preset = null, autoFocus = false, pairSelects = false, onSubmitted, className = "" }) {
  const t = useTranslations("Lead");
  const locale = useLocale();
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const id = (key) => `${idPrefix}-${key}`;

  const projectLabel = (value) => {
    if (!value) return t("noPreference");
    const [kind, slug] = value.split(":");
    if (kind === "c") return t("anyInCollection", { name: collections.find((c) => c.slug === slug).title[locale] });
    return projects.find((p) => p.slug === slug).name[locale];
  };

  const onSubmit = (event) => {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    const phone = normalizePhone(String(data.get("phone")));
    const budget = String(data.get("budget") ?? "");
    const project = String(data.get("project") ?? "");
    const method = String(data.get("method"));

    const next = {};
    if (name.length < 2) next.name = t("errors.name");
    if (!/^5\d{8}$/.test(phone)) next.phone = t("errors.phone");
    if (!budget) next.budget = t("errors.budget");
    setErrors(next);
    const firstInvalid = Object.keys(next)[0];
    if (firstInvalid) {
      // By id: aria-invalid is not in the DOM until React commits the new errors.
      form.querySelector(`#${id(firstInvalid)}`)?.focus();
      return;
    }

    let waUrl = null;
    if (method === "whatsapp") {
      const text = t("waMessage", { name, project: projectLabel(project), budget: t(`budgets.${budget}`), phone: `+966${phone}` });
      waUrl = `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(text)}`;
      window.open(waUrl, "_blank", "noopener"); // inside the click: not blocked as a popup
    }

    setSending(true);
    gsap.delayedCall(FAKE_SEND, () => {
      setSending(false);
      form.reset();
      onSubmitted?.({ name, method, waUrl });
    });
  };

  const fieldError = (key) =>
    errors[key] ? (
      <p id={id(`${key}-error`)} className="mt-[0.5em] text-nav text-clay">
        {errors[key]}
      </p>
    ) : null;
  const invalid = (key) => ({ "aria-invalid": !!errors[key], "aria-describedby": errors[key] ? id(`${key}-error`) : undefined });

  return (
    <form noValidate onSubmit={onSubmit} className={`flex flex-col gap-[1em] text-body mobile:gap-[1.4em] ${className}`}>
      <div data-lead-item>
        <label htmlFor={id("name")} className="lead-label">
          {t("name")}
        </label>
        <input
          id={id("name")}
          name="name"
          type="text"
          autoComplete="name"
          required
          data-autofocus={autoFocus || undefined}
          placeholder={t("namePlaceholder")}
          className="lead-field"
          {...invalid("name")}
        />
        {fieldError("name")}
      </div>

      <div data-lead-item>
        <label htmlFor={id("phone")} className="lead-label">
          {t("phone")}
        </label>
        {/* Numbers read left to right in both languages */}
        <div dir="ltr" className="lead-field flex items-baseline gap-[0.6em] focus-within:border-clay">
          <span lang="en" className="opacity-70">
            +966
          </span>
          <input
            id={id("phone")}
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            required
            placeholder="5X XXX XXXX"
            className="-my-[0.4em] min-w-0 flex-1 bg-transparent py-[0.4em] outline-none" /* fills the field: taller tap area */
            {...invalid("phone")}
            aria-describedby={errors.phone ? id("phone-error") : id("phone-hint")}
          />
        </div>
        {fieldError("phone") ?? (
          <p id={id("phone-hint")} className="mt-[0.5em] text-nav opacity-70">
            {t("phoneHint")}
          </p>
        )}
      </div>

      <div className={pairSelects ? "grid grid-cols-2 gap-gutter tablet:grid-cols-1 tablet:gap-[1em] mobile:gap-[1.4em]" : "contents"}>
        <div data-lead-item>
          <label htmlFor={id("budget")} className="lead-label">
            {t("budget")}
          </label>
          <select id={id("budget")} name="budget" required defaultValue="" className="lead-field lead-select" {...invalid("budget")}>
            <option value="" disabled>
              {t("budgetPlaceholder")}
            </option>
            {BUDGETS.map((key) => (
              <option key={key} value={key}>
                {t(`budgets.${key}`)}
              </option>
            ))}
          </select>
          {fieldError("budget")}
        </div>

        <div data-lead-item>
          <label htmlFor={id("project")} className="lead-label">
            {t("project")}
          </label>
          {/* Re-keyed per preset so it starts on that collection or project */}
          <select key={preset ?? "none"} id={id("project")} name="project" defaultValue={preset ?? ""} className="lead-field lead-select">
            <option value="">{t("noPreference")}</option>
            {collections.map((c) => (
              <optgroup key={c.slug} label={c.title[locale]}>
                <option value={`c:${c.slug}`}>{t("anyInCollection", { name: c.title[locale] })}</option>
                {projects
                  .filter((p) => p.collection === c.slug)
                  .map((p) => (
                    <option key={p.slug} value={`p:${p.slug}`}>
                      {p.name[locale]}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>

      <fieldset data-lead-item>
        <legend className="lead-label">{t("contactBy")}</legend>
        <div className="lead-tabs grid grid-cols-2 border border-charcoal/25">
          {["call", "whatsapp"].map((method) => (
            <label key={method} className="lead-tab relative cursor-pointer py-[0.6em] text-center">
              <input type="radio" name="method" value={method} defaultChecked={method === "whatsapp"} className="peer sr-only" />
              <span className="relative z-[1]">{t(method)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div data-lead-item className="mt-auto flex flex-col gap-[0.8em] pt-[1.2em]">
        <button
          type="submit"
          disabled={sending}
          aria-busy={sending}
          className="cta-btn flex items-center justify-center gap-[0.8em] bg-clay px-[1.8em] py-[1em] text-plaster disabled:opacity-70"
        >
          <span>{sending ? t("sending") : t("submit")}</span>
          <svg viewBox="0 0 20 20" aria-hidden="true" className="cta-arrow size-[0.9em] rtl:-scale-x-100">
            <path d="M2 10h15M11 4l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        <p className="text-nav opacity-70">{t("privacy")}</p>
      </div>
    </form>
  );
}
