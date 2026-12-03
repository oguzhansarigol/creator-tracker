"use client";

import { useI18n, LANGUAGE_OPTIONS, type Locale } from "@/lib/i18n";
import { GlobeIcon } from "./icons";

/** Language picker; the choice is stored per device (localStorage) */
export default function LanguageSwitcher() {
  const { t, locale, setLocale } = useI18n();
  return (
    <label className="lang-switch" title={t.nav.language}>
      <GlobeIcon width={15} height={15} />
      <select aria-label={t.nav.language} value={locale} onChange={(e) => setLocale(e.target.value as Locale)}>
        {LANGUAGE_OPTIONS.map((l) => (
          <option key={l.id} value={l.id}>{l.name}</option>
        ))}
      </select>
    </label>
  );
}
