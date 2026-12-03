"use client";

import {
  useEffect, useLayoutEffect, useMemo, useRef, useState,
  type CSSProperties, type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import type { Video } from "@/lib/types";
import {
  getType, getStatus, getSocial, TYPES, STAGES, PUBLISH_STAGE, DETAIL_STAGES, CAL_MODES,
  stagesFor, stageDone, statusLabel, typeLabel, socialLabel, stageLabel,
  type StageDef, type StageField, type CalMode,
} from "@/lib/config";
import {
  toISO, startOfWeek, addDays, addMonths, weekdayIndex,
  monthName, weekdayName, formatMonthYear, formatWeekTitle,
} from "@/lib/dates";
import { useI18n } from "@/lib/i18n";
import {
  ChevronLeft, ChevronRight, TikTokIcon, InstagramIcon, ClapperIcon, ScissorsIcon,
} from "./icons";

type View = "week" | "month" | "year";
type Anim = "next" | "prev" | "fade";

/**
 * One calendar entry. `card` = publish date (large card). `chip` = production date (one-line chip);
 * when a video's shoot and edit dates fall on the same day they merge into one chip (two `stages`).
 */
interface Entry {
  key: string;
  kind: "card" | "chip";
  v: Video;
  stages: StageDef[];
  iso: string;
}

/** production stage icons (drawn in the item's type colour) */
const STAGE_ICON: Partial<Record<StageField, typeof ClapperIcon>> = {
  shootDate: ClapperIcon,
  editDate: ScissorsIcon,
};

interface DragState {
  entry: Entry;
  pointerId: number;
  touch: boolean;
  startX: number;
  startY: number;
  x: number;
  y: number;
  /** offset of the grabbed point from the card's top-left corner */
  offX: number;
  offY: number;
  w: number;
  h: number;
  active: boolean;
  timer: ReturnType<typeof setTimeout> | null;
}

interface Props {
  videos: Video[];
  refDate: Date;
  setRefDate: (d: Date) => void;
  onSelect: (v: Video) => void;
  onAddDate: (iso: string) => void;
  /** which dates to show: publish cards / production (shoot, edit) chips / both */
  mode: CalMode;
  onModeChange: (m: CalMode) => void;
  /** a card or chip was dropped on another day → only that stage's date(s) change */
  onMove: (v: Video, fields: StageField[], iso: string) => void;
}

const STAGE_ORDER = new Map(STAGES.map((s, i) => [s.id, i]));
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

/** sortable key of the visible period (decides the forward / back animation direction) */
const periodKey = (view: View, d: Date) =>
  view === "week"
    ? toISO(startOfWeek(d))
    : view === "month"
    ? toISO(new Date(d.getFullYear(), d.getMonth(), 1))
    : String(d.getFullYear());

/**
 * Week / month / year calendar (weeks start on Monday). Drag and drop is pointer-event based,
 * not HTML5 DnD, so it also works on touch: the mouse starts dragging after 5px, touch after a
 * 300ms long-press (a quick swipe still scrolls). Entries and cells are rendered by plain
 * functions, not inner components — inner components would remount on every render and break
 * pointer capture.
 */
export default function Calendar({
  videos, refDate, setRefDate, onSelect, onAddDate, mode, onModeChange, onMove,
}: Props) {
  const { t, intl } = useI18n();
  const [view, setView] = useState<View>("month");
  const [anim, setAnim] = useState<Anim>("fade");

  // --- drag-and-drop state ---
  const rootRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const drag = useRef<DragState | null>(null);
  const overRef = useRef<string | null>(null);
  const suppressClick = useRef(false);
  const landAnim = useRef<Animation | null>(null);
  const [ghost, setGhost] = useState<{ entry: Entry; w: number; h: number; phase: "drag" | "land" } | null>(null);
  const [overIso, setOverIso] = useState<string | null>(null);

  const byDate = useMemo(() => {
    const m = new Map<string, Entry[]>();
    const push = (en: Entry) => {
      if (!m.has(en.iso)) m.set(en.iso, []);
      m.get(en.iso)!.push(en);
    };
    for (const v of videos) {
      if (mode !== "publish") {
        // production stages on the same day share one chip
        const perDay = new Map<string, StageDef[]>();
        for (const stage of stagesFor(v.type, DETAIL_STAGES)) {
          const iso = v[stage.id];
          if (!iso) continue;
          if (!perDay.has(iso)) perDay.set(iso, []);
          perDay.get(iso)!.push(stage);
        }
        for (const [iso, stages] of perDay) {
          push({ key: `${v.id}:${stages.map((s) => s.id).join("+")}`, kind: "chip", v, stages, iso });
        }
      }
      if (mode !== "production" && v.date) {
        push({ key: `${v.id}:date`, kind: "card", v, stages: [PUBLISH_STAGE], iso: v.date });
      }
    }
    // within a day: chips first (shoot → edit), then publish cards
    const rank = (en: Entry) => (en.kind === "chip" ? 0 : 100) + STAGE_ORDER.get(en.stages[0].id)!;
    for (const list of m.values()) list.sort((a, b) => rank(a) - rank(b));
    return m;
  }, [videos, mode]);

  // the year view always shows publish dates
  const pubByDate = useMemo(() => {
    const m = new Map<string, Video[]>();
    for (const v of videos) {
      if (!v.date) continue;
      if (!m.has(v.date)) m.set(v.date, []);
      m.get(v.date)!.push(v);
    }
    return m;
  }, [videos]);

  const today = new Date();
  const isToday = (d: Date) =>
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate();

  const go = (dir: number) => {
    setAnim(dir > 0 ? "next" : "prev");
    if (view === "week") setRefDate(addDays(refDate, dir * 7));
    else if (view === "month") setRefDate(addMonths(refDate, dir));
    else setRefDate(new Date(refDate.getFullYear() + dir, refDate.getMonth(), 1));
  };
  const goToday = () => {
    const now = new Date();
    const a = periodKey(view, refDate);
    const b = periodKey(view, now);
    if (a !== b) setAnim(b > a ? "next" : "prev");
    setRefDate(now);
  };
  const changeView = (v: View) => {
    if (v === view) return;
    setAnim("fade");
    setView(v);
  };
  const changeMode = (m: CalMode) => {
    if (m === mode) return;
    setAnim("fade");
    onModeChange(m);
  };

  const title =
    view === "year"
      ? `${refDate.getFullYear()}`
      : view === "month"
      ? formatMonthYear(intl, refDate)
      : (() => {
          const s = startOfWeek(refDate);
          return formatWeekTitle(intl, s, addDays(s, 6));
        })();

  /* ---------- drag and drop ---------- */

  const placeGhost = () => {
    const d = drag.current;
    const g = ghostRef.current;
    if (d && g) g.style.transform = `translate3d(${d.x - d.offX}px, ${d.y - d.offY}px, 0)`;
  };

  const isoAt = (x: number, y: number): string | null => {
    const cell = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-iso]");
    return cell && rootRef.current?.contains(cell) ? cell.dataset.iso ?? null : null;
  };

  // while dragging near the top / bottom edge of the viewport the page scrolls (to reach other rows)
  const autoScroll = () => {
    const d = drag.current;
    if (!d?.active) return;
    const edge = 70;
    const h = window.innerHeight;
    const dy =
      d.y < edge ? -Math.ceil((edge - d.y) / 5)
      : d.y > h - edge ? Math.ceil((d.y - (h - edge)) / 5)
      : 0;
    if (dy) {
      window.scrollBy(0, dy);
      const iso = isoAt(d.x, d.y); // the page moved → the day under the pointer may have changed
      if (iso !== overRef.current) {
        overRef.current = iso;
        setOverIso(iso);
      }
    }
    requestAnimationFrame(autoScroll);
  };

  const activate = (d: DragState) => {
    landAnim.current?.cancel(); // cut short a previous card that is still landing
    landAnim.current = null;
    d.active = true;
    overRef.current = d.entry.iso;
    setOverIso(d.entry.iso);
    setGhost({ entry: d.entry, w: d.w, h: d.h, phase: "drag" });
    if (d.touch && "vibrate" in navigator) navigator.vibrate(8);
    requestAnimationFrame(autoScroll);
  };

  const endDrag = (commit: boolean) => {
    const d = drag.current;
    if (!d) return;
    if (d.timer) clearTimeout(d.timer);
    drag.current = null;
    if (!d.active) return; // the drag never started → a normal click
    // the click that follows the drop must not open the card
    suppressClick.current = true;
    setTimeout(() => { suppressClick.current = false; }, 80);
    const target = commit ? overRef.current : null;
    overRef.current = null;
    setOverIso(null);
    if (target && target !== d.entry.iso) onMove(d.entry.v, d.entry.stages.map((s) => s.id), target);
    setGhost((g) => (g ? { ...g, phase: "land" } : g));
  };

  const onChipDown = (e: ReactPointerEvent<HTMLDivElement>, entry: Entry) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (drag.current) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const d: DragState = {
      entry,
      pointerId: e.pointerId,
      touch: e.pointerType !== "mouse",
      startX: e.clientX, startY: e.clientY,
      x: e.clientX, y: e.clientY,
      offX: e.clientX - r.left, offY: e.clientY - r.top,
      w: r.width,
      h: r.height,
      active: false,
      timer: null,
    };
    drag.current = d;
    if (d.touch) {
      d.timer = setTimeout(() => { if (drag.current === d) activate(d); }, 300);
    } else {
      // keep receiving moves even when the mouse leaves the card
      try { el.setPointerCapture(e.pointerId); } catch { /* yoksay */ }
    }
  };

  const onChipMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.pointerId) return;
    d.x = e.clientX;
    d.y = e.clientY;
    if (!d.active) {
      const dist = Math.hypot(d.x - d.startX, d.y - d.startY);
      if (d.touch) {
        // the finger moved before the long-press fired → this is a page scroll
        if (dist > 10) { if (d.timer) clearTimeout(d.timer); drag.current = null; }
        return;
      }
      if (dist >= 5) activate(d); // the ghost is positioned on the next paint (layout effect)
      return;
    }
    placeGhost();
    const iso = isoAt(d.x, d.y);
    if (iso !== overRef.current) {
      overRef.current = iso;
      setOverIso(iso);
    }
  };

  const onChipUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId === e.pointerId) endDrag(true);
  };
  const onChipCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId === e.pointerId) endDrag(false);
  };

  // place the ghost under the pointer once it is in the DOM
  useLayoutEffect(() => {
    if (ghost?.phase === "drag") placeGhost();
  }, [ghost]);

  // on drop: the ghost glides to the card's new position, then the real card shows
  useLayoutEffect(() => {
    if (ghost?.phase !== "land") return;
    const g = ghostRef.current;
    const done = () => { landAnim.current = null; setGhost(null); };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!g || reduce || typeof g.animate !== "function") { done(); return; }
    // a dropped chip may have merged with another stage → find it by video + stage, not by key
    const want = ghost.entry.stages[0].id;
    const target = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>(`[data-evid="${CSS.escape(ghost.entry.v.id)}"]`) ?? [],
    ).find((el) => (el.dataset.evstages ?? "").split("+").includes(want));
    let a: Animation;
    if (target) {
      const r = target.getBoundingClientRect();
      const opts: KeyframeAnimationOptions = { duration: 230, easing: EASE, fill: "forwards" };
      a = g.animate(
        [{ transform: g.style.transform }, { transform: `translate3d(${r.left}px, ${r.top}px, 0)` }],
        opts,
      );
      g.firstElementChild?.animate(
        [{ transform: "scale(1.03)" }, { transform: "scale(1)", boxShadow: "0 0 0 rgba(0, 0, 0, 0)" }],
        opts,
      );
    } else {
      // the card ended up under "+N more" → just fade out
      a = g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: "forwards" });
    }
    landAnim.current = a;
    a.onfinish = done;
    return () => { a.onfinish = null; };
  }, [ghost]);

  // Esc while dragging → cancel
  useEffect(() => {
    if (ghost?.phase !== "drag") return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") endDrag(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // don't scroll the page while dragging on touch (React's touchmove is passive, so bind it by hand)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onTouchMove = (e: TouchEvent) => {
      if (drag.current?.active && e.cancelable) e.preventDefault();
    };
    root.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => {
      root.removeEventListener("touchmove", onTouchMove);
      if (drag.current?.timer) clearTimeout(drag.current.timer);
      drag.current = null;
    };
  }, []);

  /* ---------- rendering ---------- */

  const roomy = view === "week" ? " ev-roomy" : "";
  const entryClass = (en: Entry) => `cal-event ${en.kind === "card" ? "ev-v" : "ev-chip"}${roomy}`;
  /** are all of the chip's stages done (has the status moved past them)? */
  const allDone = (en: Entry) => en.stages.every((s) => stageDone(s, en.v.status));
  const entryStyle = (en: Entry): CSSProperties => {
    // cards and chips take their colour from the item's type: Video blue, Shorts pink
    // (stage colours are not used in the calendar; the icon tells the stage)
    const c = getType(en.v.type).color;
    return {
      "--ev-glow": `${c}40`, "--ev-tint": `${c}24`, "--ev-bd": `${c}52`, "--ev-bd-hi": `${c}b3`,
    } as CSSProperties;
  };

  const entryBody = (en: Entry) => {
    const { v } = en;
    if (en.kind === "chip") {
      // production chip: stage icon(s) in the type colour + title; no badge, no platform icons
      const c = getType(v.type).color;
      return (
        <>
          <span className="chip-icons">
            {en.stages.map((s) => {
              const Icon = STAGE_ICON[s.id];
              return Icon && (
                <span
                  key={s.id}
                  className={stageDone(s, v.status) ? "ic-done" : undefined}
                  style={{ color: c, background: `${c}2e` }}
                >
                  <Icon width={12} height={12} />
                </span>
              );
            })}
          </span>
          <span className="chip-name">{v.name || t.common.untitled}</span>
        </>
      );
    }
    const ty = getType(v.type);
    const st = getStatus(v.status);
    const kind = (
      <span className="ev-kind" style={{ color: ty.color }}>
        <i style={{ background: ty.color }} />
        {typeLabel(t, ty.id)}
      </span>
    );
    const socials = v.type === "Shorts" && (
      <span className="ev-soc">
        <span title={`TikTok: ${socialLabel(t, v.tiktok)}`} style={{ color: getSocial(v.tiktok).color, lineHeight: 0 }}>
          <TikTokIcon width={13} height={13} />
        </span>
        <span title={`Instagram: ${socialLabel(t, v.instagram)}`} style={{ color: getSocial(v.instagram).color, lineHeight: 0 }}>
          <InstagramIcon width={13} height={13} />
        </span>
      </span>
    );
    return (
      <>
        <div className="ev-head">
          {kind}
          <span className="ev-head-r">{socials}</span>
        </div>
        <div className="ev-title">{v.name || t.common.untitled}</div>
        <div className="ev-foot">
          <span className="status-chip" style={{ color: st.color, background: `${st.color}24` }}>
            {statusLabel(t, v.status)}
          </span>
        </div>
      </>
    );
  };

  const renderEntry = (en: Entry) => {
    const { v } = en;
    // the dragged entry: same video + same stage (still matches after merging with another stage)
    const g = ghost?.entry;
    const isGhost = !!g && g.v.id === v.id && en.stages.some((s) => s.id === g.stages[0].id);
    const state = isGhost ? (ghost!.phase === "drag" ? " ev-dragging" : " ev-landing") : "";
    const done = en.kind === "chip" && allDone(en);
    const what = en.kind === "chip"
      ? `${en.stages.map((s) => stageLabel(t, s.id)).join(" + ")}${done ? ` ${t.calendar.done}` : ""} · `
      : "";
    return (
      <div
        key={en.key}
        data-evkey={en.key}
        data-evid={v.id}
        data-evstages={en.stages.map((s) => s.id).join("+")}
        className={entryClass(en) + (done ? " chip-done" : "") + state}
        style={entryStyle(en)}
        title={`${v.name} · ${typeLabel(t, v.type)} · ${what}${statusLabel(t, v.status)}`}
        onClick={(e) => {
          e.stopPropagation();
          if (suppressClick.current) { suppressClick.current = false; return; }
          onSelect(v);
        }}
        onPointerDown={(e) => onChipDown(e, en)}
        onPointerMove={onChipMove}
        onPointerUp={onChipUp}
        onPointerCancel={onChipCancel}
      >
        {entryBody(en)}
      </div>
    );
  };

  /** `limit`: most chips / cards shown per day in the month view (unlimited in the week view) */
  const renderCell = (key: string, d: Date, dim: boolean, limit: { chips: number; cards: number } | null) => {
    const iso = toISO(d);
    const all = byDate.get(iso) ?? [];
    // order is kept (chips, then cards); whatever doesn't fit goes under "+N more"
    const chips = all.filter((en) => en.kind === "chip");
    const cards = all.filter((en) => en.kind === "card");
    const evs = limit ? [...chips.slice(0, limit.chips), ...cards.slice(0, limit.cards)] : all;
    const hidden = all.length - evs.length;
    const over = ghost?.phase === "drag" && overIso === iso && iso !== ghost.entry.iso;
    return (
      <div
        key={key}
        data-iso={iso}
        className={`cal-cell${dim ? " dim" : ""}${isToday(d) ? " today" : ""}${over ? " drop-over" : ""}`}
        onClick={() => onAddDate(iso)}
        title={t.calendar.cellTitle}
      >
        <div className="cal-cell-head">
          <span className="cal-add" title={t.common.add}>+</span>
          {/* the day name only shows in the vertical week view on phones */}
          <span className={`dayname${weekdayIndex(d) >= 5 ? " weekend" : ""}`}>{weekdayName(intl, weekdayIndex(d), "short")}</span>
          <span className="daynum">{d.getDate()}</span>
        </div>
        {/* `display: contents` on desktop (no layout effect); the card column in the phone week view */}
        <div className="cal-evs">
        {evs.map(renderEntry)}
        {hidden > 0 && (
          <button
            type="button"
            className="cal-more"
            title={t.calendar.moreTitle}
            onClick={(e) => {
              e.stopPropagation();
              setAnim("fade");
              setRefDate(d);
              setView("week");
            }}
          >
            {t.calendar.more(hidden)}
          </button>
        )}
        </div>
      </div>
    );
  };

  // weeks in the month view: a trailing week that belongs wholly to the next month is skipped
  const monthStart = startOfWeek(new Date(refDate.getFullYear(), refDate.getMonth(), 1));
  const monthWeeks = addDays(monthStart, 35).getMonth() === refDate.getMonth() ? 6 : 5;

  // period / view / mode changes re-key the cells → the enter animation replays
  const gridKey = `${view}:${periodKey(view, refDate)}:${mode}`;
  const monthLimit = { chips: mode === "production" ? 5 : 3, cards: 2 };

  return (
    <div
      ref={rootRef}
      className={`ccal${ghost?.phase === "drag" ? " cal-dragging" : ""}`}
      onContextMenu={(e) => { if (drag.current) e.preventDefault(); }}
    >
      <div className="cal-toolbar">
        <div className="cal-nav">
          <button className="btn" aria-label="‹" onClick={() => go(-1)}><ChevronLeft /></button>
          <button className="btn" onClick={goToday}>{t.calendar.today}</button>
          <button className="btn" aria-label="›" onClick={() => go(1)}><ChevronRight /></button>
        </div>
        <div className="cal-title">{title}</div>
        <div className="cal-spacer" style={{ flex: 1 }} />
        <div className="tabs cal-mode" role="group" aria-label={t.calendar.modeGroup}>
          {CAL_MODES.map((m) => (
            <button
              key={m}
              className={mode === m ? "active" : ""}
              aria-pressed={mode === m}
              title={t.calMode[m].hint}
              onClick={() => changeMode(m)}
            >
              {t.calMode[m].label}
            </button>
          ))}
        </div>
        <div className="tabs">
          <button className={view === "week" ? "active" : ""} onClick={() => changeView("week")}>{t.calendar.week}</button>
          <button className={view === "month" ? "active" : ""} onClick={() => changeView("month")}>{t.calendar.month}</button>
          <button className={view === "year" ? "active" : ""} onClick={() => changeView("year")}>{t.calendar.year}</button>
        </div>
      </div>

      {view !== "year" && (
        <div className={`cal-grid anim-${anim}${view === "week" ? " week-grid" : ""}`}>
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className={`cal-dow${i >= 5 ? " weekend" : ""}`}>
              {weekdayName(intl, i, view === "week" ? "long" : "short")}
            </div>
          ))}
          {view === "week" && (() => {
            const s = startOfWeek(refDate);
            return Array.from({ length: 7 }, (_, i) =>
              renderCell(`${gridKey}:${i}`, addDays(s, i), false, null));
          })()}
          {view === "month" && Array.from({ length: monthWeeks * 7 }, (_, i) => {
            const d = addDays(monthStart, i);
            const dim = d.getMonth() !== refDate.getMonth();
            return renderCell(`${gridKey}:${i}`, d, dim, monthLimit);
          })}
        </div>
      )}

      {view === "year" && (
        <div key={gridKey} className="year-grid anim-fade">
          {Array.from({ length: 12 }, (_, month) => (
            <MiniMonth
              key={month}
              year={refDate.getFullYear()}
              month={month}
              byDate={pubByDate}
              isToday={isToday}
              locale={intl}
              onPick={() => {
                setAnim("fade");
                setRefDate(new Date(refDate.getFullYear(), month, 1));
                setView("month");
              }}
            />
          ))}
        </div>
      )}

      <div className="legend">
        {(view === "year" || mode !== "production") && TYPES.map((s) => (
          <span className="item" key={s.id}>
            <span className="swatch" style={{ background: s.color }} />
            {typeLabel(t, s.id)}
          </span>
        ))}
        {view !== "year" && mode !== "publish" && DETAIL_STAGES.map((s) => {
          const Icon = STAGE_ICON[s.id];
          return (
            <span className="item" key={s.id}>
              {Icon && <span style={{ color: "var(--text-dim)", lineHeight: 0 }}><Icon width={13} height={13} /></span>}
              {stageLabel(t, s.id)}
            </span>
          );
        })}
      </div>
      {view !== "year" && (
        <p className="hint">{t.calendar.hint}</p>
      )}

      {ghost && createPortal(
        <div ref={ghostRef} className="cal-ghost" style={{ width: ghost.w, height: ghost.h }}>
          <div
            className={`${entryClass(ghost.entry)}${ghost.entry.kind === "chip" && allDone(ghost.entry) ? " chip-done" : ""} ghost-chip`}
            style={entryStyle(ghost.entry)}
          >
            {entryBody(ghost.entry)}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}

function MiniMonth({
  year, month, byDate, isToday, locale, onPick,
}: {
  year: number;
  month: number;
  byDate: Map<string, Video[]>;
  isToday: (d: Date) => boolean;
  locale: string;
  onPick: () => void;
}) {
  const first = new Date(year, month, 1);
  const gridStart = startOfWeek(first);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  // drop the last week when it is empty
  const weeks = cells[35].getMonth() === month ? 6 : 5;
  return (
    <div className="mini-month" onClick={onPick}>
      <h4>{monthName(locale, month)}</h4>
      <div className="mini-grid">
        {Array.from({ length: 7 }, (_, i) => <div key={i} className="mini-dow">{weekdayName(locale, i, "narrow")}</div>)}
        {cells.slice(0, weeks * 7).map((d, i) => {
          const inMonth = d.getMonth() === month;
          if (!inMonth) return <div key={i} className="mini-day empty-day" />;
          const evs = byDate.get(toISO(d)) ?? [];
          const types = [...new Set(evs.map((e) => e.type))];
          let bg: string | undefined;
          if (types.length === 1) bg = getType(types[0]).color;
          else if (types.length > 1)
            bg = `linear-gradient(135deg, ${getType("Video").color} 50%, ${getType("Shorts").color} 50%)`;
          return (
            <div
              key={i}
              className={`mini-day${evs.length ? " has" : ""}${isToday(d) ? " today" : ""}`}
              style={evs.length ? { background: bg, color: "#0c0c0c" } : undefined}
              title={evs.map((e) => e.name).join("\n")}
            >
              {d.getDate()}
            </div>
          );
        })}
      </div>
    </div>
  );
}
