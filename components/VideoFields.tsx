"use client";

import type { Video, VideoType, SocialState } from "@/lib/types";
import {
  STATUSES, TYPES, SOCIAL_STATES, DETAIL_STAGES, stagesFor,
  statusLabel, typeLabel, socialLabel, stageLabel,
} from "@/lib/config";
import { useI18n } from "@/lib/i18n";

export type Draft = Omit<Video, "id" | "createdAt">;

interface Props {
  value: Draft;
  onChange: (next: Draft) => void;
  /** details mode: the shoot / edit date fields are shown too */
  details?: boolean;
}

/** Form fields of the add / edit dialog (two-column grid) */
export default function VideoFields({ value, onChange, details = false }: Props) {
  const { t } = useI18n();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) =>
    onChange({ ...value, [k]: v });

  const dateField = (
    <div className="field">
      <label>{details ? t.fields.publishDate : t.fields.date}</label>
      <input
        type="date"
        value={value.date ?? ""}
        onChange={(e) => set("date", e.target.value || null)}
      />
    </div>
  );
  // TikTok / Instagram only apply to Shorts
  const changeType = (ty: VideoType) =>
    onChange(ty === "Video" ? { ...value, type: ty, tiktok: "none", instagram: "none" } : { ...value, type: ty });
  const typeField = (
    <div className="field">
      <label>{t.fields.type}</label>
      <select value={value.type} onChange={(e) => changeType(e.target.value as VideoType)}>
        {TYPES.map((ty) => (
          <option key={ty.id} value={ty.id}>{typeLabel(t, ty.id)}</option>
        ))}
      </select>
    </div>
  );
  const nameField = (
    <div className="field">
      <label>{t.fields.name}</label>
      <input
        type="text"
        placeholder={t.fields.namePlaceholder}
        value={value.name}
        onChange={(e) => set("name", e.target.value)}
      />
    </div>
  );
  const statusField = (
    <div className="field">
      <label>{t.fields.status}</label>
      <select value={value.status} onChange={(e) => set("status", e.target.value)}>
        {STATUSES.map((s) => (
          <option key={s.id} value={s.id}>{statusLabel(t, s.id)}</option>
        ))}
      </select>
    </div>
  );
  const socialField = (platform: "tiktok" | "instagram", label: string) => (
    <div className="field">
      <label>{label}</label>
      <select value={value[platform]} onChange={(e) => set(platform, e.target.value as SocialState)}>
        {SOCIAL_STATES.map((s) => (
          <option key={s.id} value={s.id}>{socialLabel(t, s.id)}</option>
        ))}
      </select>
    </div>
  );

  const isShorts = value.type === "Shorts";

  return (
    <div className="grid2">
      {dateField}
      {typeField}
      <div className="full">{nameField}</div>
      {statusField}
      <div /> {/* alignment */}
      {isShorts && socialField("tiktok", "TikTok")}
      {isShorts && socialField("instagram", "Instagram")}
      {details && <div className="stage-sep">{t.fields.productionDates}</div>}
      {details && (
        <div className="stage-fields">
          {stagesFor(value.type, DETAIL_STAGES).map((s) => (
            <div className="field" key={s.id}>
              <label>
                <span className="stage-dot" style={{ background: s.color }} />
                {stageLabel(t, s.id)}
              </label>
              <input
                type="date"
                value={value[s.id] ?? ""}
                onChange={(e) => set(s.id, e.target.value || null)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
