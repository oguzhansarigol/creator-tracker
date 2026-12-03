"use client";

import { useI18n } from "@/lib/i18n";

interface Props {
  on: boolean;
  onChange: (on: boolean) => void;
}

/** "Details" switch: shows the shoot / edit dates in the list, cards and edit dialog */
export default function DetailToggle({ on, onChange }: Props) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className={`detail-toggle${on ? " on" : ""}`}
      onClick={() => onChange(!on)}
      title={t.details.title}
    >
      <span className="dt-track"><span className="dt-thumb" /></span>
      {t.details.label}
    </button>
  );
}
