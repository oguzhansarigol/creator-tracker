"use client";

import { useMemo, useState } from "react";
import type { Video, SocialState } from "@/lib/types";
import {
  getStatus, getType, getSocial, STATUSES, TYPES, DETAIL_STAGES, stagesFor,
  statusLabel, typeLabel, socialLabel, stageLabel,
} from "@/lib/config";
import {
  formatShort, formatCompact, weekdayName, parseISO, weekdayIndex,
  startOfWeek, toISO, getISOWeek, weekRangeLabel,
} from "@/lib/dates";
import { useI18n } from "@/lib/i18n";
import { TrashIcon, SearchIcon, PlusIcon, TikTokIcon, InstagramIcon } from "./icons";
import DetailToggle from "./DetailToggle";

interface Props {
  videos: Video[];
  onCreate: () => void;
  onEdit: (v: Video) => void;
  onDelete: (v: Video) => void;
  /** details mode: shoot / edit dates on each card */
  details: boolean;
  onDetailsChange: (on: boolean) => void;
}

const weekKeyOf = (v: Video) => (v.date ? toISO(startOfWeek(parseISO(v.date))) : "none");

function SocLogo({ kind, state }: { kind: "tt" | "ig"; state: SocialState }) {
  const { t } = useI18n();
  const s = getSocial(state);
  const Icon = kind === "tt" ? TikTokIcon : InstagramIcon;
  return (
    <span title={`${kind === "tt" ? "TikTok" : "Instagram"}: ${socialLabel(t, state)}`} style={{ color: s.color, lineHeight: 0 }}>
      <Icon width={15} height={15} />
    </span>
  );
}

/** Mobile list: tap-to-edit cards grouped by ISO week */
export default function VideoCards({ videos, onCreate, onEdit, onDelete, details, onDetailsChange }: Props) {
  const { t, intl } = useI18n();
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  const rows = useMemo(() => {
    const query = q.toLocaleLowerCase(intl);
    const r = videos.filter((v) => {
      if (statusFilter && v.status !== statusFilter) return false;
      if (typeFilter && v.type !== typeFilter) return false;
      if (query && !v.name.toLocaleLowerCase(intl).includes(query)) return false;
      return true;
    });
    return [...r].sort((a, b) => {
      const an = a.date === null, bn = b.date === null;
      if (an && !bn) return -1;
      if (!an && bn) return 1;
      if (an && bn) return b.createdAt - a.createdAt;
      if (a.date !== b.date) return a.date! < b.date! ? 1 : -1; // newest first
      return b.createdAt - a.createdAt;
    });
  }, [videos, q, statusFilter, typeFilter, intl]);

  return (
    <div className="cards">
      <div className="cards-toolbar">
        <div className="search">
          <SearchIcon />
          <input type="text" placeholder={t.list.search} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="cards-filters">
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">{t.list.allTypes}</option>
            {TYPES.map((x) => <option key={x.id} value={x.id}>{typeLabel(t, x.id)}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">{t.list.allStatuses}</option>
            {STATUSES.map((s) => <option key={s.id} value={s.id}>{statusLabel(t, s.id)}</option>)}
          </select>
        </div>
      </div>

      <button className="add-fab-row" onClick={onCreate}>
        <PlusIcon width={17} height={17} /> {t.list.addNew}
      </button>

      <div className="cards-count">
        {t.list.count(rows.length)}
        <DetailToggle on={details} onChange={onDetailsChange} />
      </div>

      <div className="cards-list">
        {rows.map((v, i) => {
          const st = getStatus(v.status);
          const ty = getType(v.type);
          const key = weekKeyOf(v);
          const prevKey = i > 0 ? weekKeyOf(rows[i - 1]) : null;
          const showHead = i === 0 || key !== prevKey;
          const head = v.date
            ? t.list.week(getISOWeek(parseISO(v.date)), weekRangeLabel(intl, v.date))
            : t.common.noDate;
          return (
            <div key={v.id}>
              {showHead && <div className="week-head">{head}</div>}
              <div className="vcard" onClick={() => onEdit(v)}>
                <div className="vcard-top">
                  <span className="vcard-date">
                    {v.date ? (
                      <>
                        {formatShort(intl, v.date)} <i>{weekdayName(intl, weekdayIndex(parseISO(v.date)), "long")}</i>
                      </>
                    ) : (
                      <i>{t.common.noDate}</i>
                    )}
                  </span>
                  <span className="status-chip" style={{ color: st.color, background: st.color + "1f" }}>
                    {statusLabel(t, v.status)}
                  </span>
                </div>
                <div className="vcard-name">{v.name || t.common.untitled}</div>
                {details && (
                  <div className="vcard-stages">
                    {stagesFor(v.type, DETAIL_STAGES).map((s) => {
                      const iso = v[s.id];
                      return (
                        <span key={s.id} className={`stage-chip${iso ? "" : " unset"}`}>
                          <span className="stage-dot" style={{ background: s.color, margin: 0 }} />
                          {stageLabel(t, s.id)} <b>{iso ? formatCompact(intl, iso) : "—"}</b>
                        </span>
                      );
                    })}
                  </div>
                )}
                <div className="vcard-bottom">
                  <span className="type-pill" style={{ background: ty.color }}>{typeLabel(t, v.type)}</span>
                  {v.type === "Shorts" && (
                    <span className="vcard-socials">
                      <SocLogo kind="tt" state={v.tiktok} />
                      <SocLogo kind="ig" state={v.instagram} />
                    </span>
                  )}
                  <span style={{ flex: 1 }} />
                  <button
                    className="icon-btn danger"
                    onClick={(e) => { e.stopPropagation(); onDelete(v); }}
                    title={t.common.delete}
                    aria-label={t.common.delete}
                  >
                    <TrashIcon width={16} height={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {rows.length === 0 && <div className="empty">{t.list.emptyShort}</div>}
      </div>
    </div>
  );
}
