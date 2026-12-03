"use client";

import { useEffect, useMemo, useState } from "react";
import type { Video, VideoType, SocialState } from "@/lib/types";
import type { Draft } from "./VideoFields";
import {
  getStatus, getType, getSocial, STATUSES, TYPES, DETAIL_STAGES, PUBLISH_STAGE, DEFAULT_STATUS,
  statusLabel, typeLabel, socialLabel, stageLabel,
} from "@/lib/config";
import {
  formatShort, formatCompact, formatLong, weekdayName, parseISO, weekdayIndex,
  startOfWeek, toISO, getISOWeek, weekRangeLabel,
} from "@/lib/dates";
import { useI18n } from "@/lib/i18n";
import { TrashIcon, SearchIcon, PlusIcon, FolderIcon } from "./icons";
import DetailToggle from "./DetailToggle";

type SortKey = "date" | "type" | "status" | "name";
type Dir = "asc" | "desc";

interface Props {
  videos: Video[];
  onAdd: (draft: Draft) => void;
  onUpdate: (id: string, draft: Draft) => void;
  onDelete: (v: Video) => void;
  onFolder: (v: Video) => void;
  /** details mode: shoot / edit date columns */
  details: boolean;
  onDetailsChange: (on: boolean) => void;
}

const SOC_ORDER: SocialState[] = ["none", "not-posted", "posted", "scheduled"];
const toDraft = (v: Video): Draft => ({
  date: v.date, type: v.type, status: v.status,
  name: v.name, tiktok: v.tiktok, instagram: v.instagram,
  shootDate: v.shootDate ?? null,
  editDate: v.editDate ?? null,
});
/** stage column width: enough for the header (dot + upper-case label) */
const stageColWidth = (label: string) => Math.max(92, 38 + label.length * 8);
const weekKeyOf = (v: Video) => (v.date ? toISO(startOfWeek(parseISO(v.date))) : "none");

const newDraft = (): Draft => ({
  date: null, type: "Video", status: DEFAULT_STATUS,
  name: "", tiktok: "none", instagram: "none",
  shootDate: null, editDate: null,
});

/* --- small cell components (all save immediately) --- */

function DateDisplay({
  value, onChange, compact = false,
}: {
  value: string | null;
  onChange: (v: string | null) => void;
  /** narrow column: "Nov 12 Wed" */
  compact?: boolean;
}) {
  const { t, intl } = useI18n();
  const [edit, setEdit] = useState(false);
  if (edit) {
    return (
      <input
        type="date"
        autoFocus
        defaultValue={value ?? ""}
        onBlur={(e) => { onChange(e.target.value || null); setEdit(false); }}
        onKeyDown={(e) => {
          if (e.key === "Enter") { onChange((e.target as HTMLInputElement).value || null); setEdit(false); }
          if (e.key === "Escape") setEdit(false);
        }}
      />
    );
  }
  if (compact) {
    return (
      <span
        className="date-display compact"
        onClick={() => setEdit(true)}
        title={value ? t.list.dateTitle(formatLong(intl, value)) : t.list.dateAdd}
      >
        {value ? (
          <>
            {formatCompact(intl, value)} <i>{weekdayName(intl, weekdayIndex(parseISO(value)), "short")}</i>
          </>
        ) : (
          <span className="dd-empty">—</span>
        )}
      </span>
    );
  }
  return (
    <span className="date-display" onClick={() => setEdit(true)} title={t.list.dateChange}>
      {value ? (
        <>
          {formatShort(intl, value)}{" "}
          <span style={{ color: "var(--text-faint)" }}>{weekdayName(intl, weekdayIndex(parseISO(value)), "long")}</span>
        </>
      ) : (
        <span className="no-date">{t.common.noDate}</span>
      )}
    </span>
  );
}

function NameInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [val, setVal] = useState(value);
  useEffect(() => setVal(value), [value]);
  return (
    <input
      className="name-input"
      value={val}
      onChange={(e) => setVal(e.target.value)}
      onBlur={() => { if (val !== value) onChange(val); }}
      onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
    />
  );
}

function TypeSelect({ value, onChange }: { value: VideoType; onChange: (v: VideoType) => void }) {
  const { t } = useI18n();
  const ty = getType(value);
  return (
    <select className="cell-select type-select" style={{ background: ty.color }}
      value={value} onChange={(e) => onChange(e.target.value as VideoType)}>
      {TYPES.map((x) => <option key={x.id} value={x.id}>{typeLabel(t, x.id)}</option>)}
    </select>
  );
}

function StatusSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useI18n();
  const st = getStatus(value);
  return (
    <select className="cell-select status-select" style={{ color: st.color }}
      value={value} onChange={(e) => onChange(e.target.value)}>
      {STATUSES.map((s) => <option key={s.id} value={s.id}>{statusLabel(t, s.id)}</option>)}
    </select>
  );
}

function SocialDot({ state, label, onChange }: { state: SocialState; label: string; onChange: (s: SocialState) => void }) {
  const { t } = useI18n();
  const s = getSocial(state);
  return (
    <button
      type="button"
      className="dot-btn"
      title={t.list.socialTitle(label, socialLabel(t, state))}
      onClick={() => onChange(SOC_ORDER[(SOC_ORDER.indexOf(state) + 1) % SOC_ORDER.length])}
    >
      <span className="social-dot" style={{ background: s.color }} />
    </button>
  );
}

/* --- the add row at the top --- */
function AddRow({ onAdd, details }: { onAdd: (d: Draft) => void; details: boolean }) {
  const { t } = useI18n();
  const [d, setD] = useState<Draft>(newDraft);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));
  const commit = () => {
    if (!d.name.trim()) return;
    onAdd(d);
    setD((p) => ({ ...newDraft(), type: p.type }));
  };
  return (
    <tr className="add-row">
      <td className="wk-cell add-plus" title={t.list.newRow}><PlusIcon width={15} height={15} /></td>
      {/* in details mode the columns follow the workflow: shoot → edit → publish */}
      {details && DETAIL_STAGES.map((s) => (
        <td key={s.id} className="date-cell">
          {s.videoOnly && d.type !== "Video"
            ? <span className="na">—</span>
            : <DateDisplay compact value={d[s.id] ?? null} onChange={(x) => set(s.id, x)} />}
        </td>
      ))}
      <td>
        {details
          ? <DateDisplay compact value={d.date} onChange={(x) => set("date", x)} />
          : <input type="date" value={d.date ?? ""} onChange={(e) => set("date", e.target.value || null)} />}
      </td>
      <td>
        <TypeSelect
          value={d.type}
          onChange={(v) => setD((p) => (v === "Video" ? { ...p, type: v, tiktok: "none", instagram: "none" } : { ...p, type: v }))}
        />
      </td>
      <td><StatusSelect value={d.status} onChange={(v) => set("status", v)} /></td>
      <td>
        <input
          className="name-input"
          placeholder={t.list.newRowPlaceholder}
          value={d.name}
          onChange={(e) => set("name", e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") commit(); }}
        />
      </td>
      <td style={{ textAlign: "center" }}>
        {d.type === "Shorts" ? <SocialDot state={d.tiktok} label="TikTok" onChange={(s) => set("tiktok", s)} /> : <span className="na">—</span>}
      </td>
      <td style={{ textAlign: "center" }}>
        {d.type === "Shorts" ? <SocialDot state={d.instagram} label="Instagram" onChange={(s) => set("instagram", s)} /> : <span className="na">—</span>}
      </td>
      <td className="actions-cell">
        <button className="btn primary sm" onClick={commit} disabled={!d.name.trim()}>{t.common.add}</button>
      </td>
    </tr>
  );
}

/** Desktop table: inline editing, sorting, search and filters; rows grouped by ISO week */
export default function VideoList({ videos, onAdd, onUpdate, onDelete, onFolder, details, onDetailsChange }: Props) {
  const { t, intl } = useI18n();
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [dir, setDir] = useState<Dir>("desc");

  const patch = (v: Video, p: Partial<Draft>) => onUpdate(v.id, { ...toDraft(v), ...p });

  const toggleSort = (k: SortKey) => {
    if (k === sortKey) setDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(k); setDir(k === "name" || k === "type" ? "asc" : "desc"); }
  };

  const rows = useMemo(() => {
    const query = q.toLocaleLowerCase(intl);
    const r = videos.filter((v) => {
      if (statusFilter && v.status !== statusFilter) return false;
      if (typeFilter && v.type !== typeFilter) return false;
      if (query && !v.name.toLocaleLowerCase(intl).includes(query)) return false;
      return true;
    });
    // sort by what the user sees (translated labels), not by internal ids
    const sortText = (v: Video) =>
      sortKey === "status" ? statusLabel(t, v.status) : sortKey === "type" ? typeLabel(t, v.type) : v.name;
    const mul = dir === "asc" ? 1 : -1;
    // undated items always stay on top, newest first
    return [...r].sort((a, b) => {
      const an = a.date === null, bn = b.date === null;
      if (an && !bn) return -1;
      if (!an && bn) return 1;
      if (an && bn) return b.createdAt - a.createdAt;
      let cmp = 0;
      if (sortKey === "date") cmp = a.date! < b.date! ? -1 : a.date! > b.date! ? 1 : a.createdAt - b.createdAt;
      else {
        cmp = sortText(a).localeCompare(sortText(b), intl);
        if (cmp === 0 && sortKey !== "name") cmp = a.date! < b.date! ? -1 : 1;
      }
      return cmp * mul;
    });
  }, [videos, q, statusFilter, typeFilter, sortKey, dir, intl, t]);

  const grouped = sortKey === "date";
  // rowSpan info for the week cell of each row
  const wkInfo = rows.map((v, i) => {
    const key = weekKeyOf(v);
    const start = i === 0 || weekKeyOf(rows[i - 1]) !== key;
    let size = 1;
    if (start) { let j = i + 1; while (j < rows.length && weekKeyOf(rows[j]) === key) { size++; j++; } }
    return { start, size, weekNum: v.date ? getISOWeek(parseISO(v.date)) : null };
  });

  const arrow = (k: SortKey) => (sortKey === k ? <span className="arrow">{dir === "asc" ? "▲" : "▼"}</span> : null);

  return (
    <>
      <div className="toolbar">
        <div className="search">
          <SearchIcon />
          <input type="text" placeholder={t.list.search} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ width: 130 }}>
          <option value="">{t.list.allTypes}</option>
          {TYPES.map((x) => <option key={x.id} value={x.id}>{typeLabel(t, x.id)}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: 170 }}>
          <option value="">{t.list.allStatuses}</option>
          {STATUSES.map((s) => <option key={s.id} value={s.id}>{statusLabel(t, s.id)}</option>)}
        </select>
        <DetailToggle on={details} onChange={onDetailsChange} />
        <span className="count">{t.list.count(rows.length)}</span>
      </div>

      <div className={`table-wrap${details ? " scroll-x" : ""}`}>
        <table className="grid">
          <thead>
            <tr>
              <th className="wk-col" style={{ width: 34 }} title={t.list.weekOfYear}>{t.list.weekShort}</th>
              {details ? (
                <>
                  {DETAIL_STAGES.map((s) => (
                    <th key={s.id} className="stage-th" style={{ width: stageColWidth(stageLabel(t, s.id)) }}>
                      <span className="stage-dot" style={{ background: s.color }} />
                      {stageLabel(t, s.id)}
                    </th>
                  ))}
                  <th onClick={() => toggleSort("date")} style={{ width: stageColWidth(stageLabel(t, PUBLISH_STAGE.id)) + 14 }}>
                    <span className="stage-dot" style={{ background: PUBLISH_STAGE.color }} />
                    {stageLabel(t, PUBLISH_STAGE.id)} {arrow("date")}
                  </th>
                </>
              ) : (
                <th onClick={() => toggleSort("date")} style={{ width: 200 }}>{t.fields.date} {arrow("date")}</th>
              )}
              <th onClick={() => toggleSort("type")} style={{ width: 110 }}>{t.fields.type} {arrow("type")}</th>
              <th onClick={() => toggleSort("status")} style={{ width: 165 }}>{t.fields.status} {arrow("status")}</th>
              <th onClick={() => toggleSort("name")} style={details ? { minWidth: 190 } : undefined}>{t.fields.name} {arrow("name")}</th>
              <th style={{ width: 70, textAlign: "center" }}>TikTok</th>
              <th style={{ width: 80, textAlign: "center" }}>Instagram</th>
              <th style={{ width: 84 }}></th>
            </tr>
          </thead>
          <tbody>
            <AddRow onAdd={onAdd} details={details} />
            {rows.map((v, i) => {
              const info = wkInfo[i];
              const showSep = grouped && info.start && i > 0;
              return (
                <tr key={v.id} className={`${i % 2 ? "even" : ""}${showSep ? " wk-start" : ""}`}>
                  {(!grouped || info.start) && (
                    <td
                      className="wk-cell"
                      rowSpan={grouped ? info.size : 1}
                      title={v.date && info.weekNum ? t.list.week(info.weekNum, weekRangeLabel(intl, v.date)) : ""}
                    >
                      <span className="wk-num">{info.weekNum ?? "—"}</span>
                    </td>
                  )}
                  {details && DETAIL_STAGES.map((s) => (
                    <td key={s.id} className="date-cell">
                      {s.videoOnly && v.type !== "Video"
                        ? <span className="na">—</span>
                        : <DateDisplay compact value={v[s.id] ?? null} onChange={(d) => patch(v, { [s.id]: d })} />}
                    </td>
                  ))}
                  <td className="date-cell">
                    <DateDisplay compact={details} value={v.date} onChange={(d) => patch(v, { date: d })} />
                  </td>
                  <td>
                    <TypeSelect
                      value={v.type}
                      onChange={(ty) => patch(v, ty === "Video" ? { type: ty, tiktok: "none", instagram: "none" } : { type: ty })}
                    />
                  </td>
                  <td><StatusSelect value={v.status} onChange={(s) => patch(v, { status: s })} /></td>
                  <td className="name-cell"><NameInput value={v.name} onChange={(n) => patch(v, { name: n })} /></td>
                  <td style={{ textAlign: "center" }}>
                    {v.type === "Shorts" ? <SocialDot state={v.tiktok} label="TikTok" onChange={(s) => patch(v, { tiktok: s })} /> : <span className="na">—</span>}
                  </td>
                  <td style={{ textAlign: "center" }}>
                    {v.type === "Shorts" ? <SocialDot state={v.instagram} label="Instagram" onChange={(s) => patch(v, { instagram: s })} /> : <span className="na">—</span>}
                  </td>
                  <td className="actions-cell">
                    <button
                      className={`icon-btn ${v.folder ? "has-folder" : "row-del"}`}
                      title={v.folder ? t.list.folderLinked(v.folder) : t.list.chooseFolder}
                      aria-label={v.folder ? t.list.folderLinked(v.folder) : t.list.chooseFolder}
                      onClick={() => onFolder(v)}
                    >
                      <FolderIcon width={15} height={15} />
                    </button>
                    <button
                      className="icon-btn danger row-del"
                      title={t.common.delete}
                      aria-label={t.common.delete}
                      onClick={() => onDelete(v)}
                    >
                      <TrashIcon width={15} height={15} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr><td colSpan={8 + (details ? DETAIL_STAGES.length : 0)} className="empty">{t.list.empty}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
