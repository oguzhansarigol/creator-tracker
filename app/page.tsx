"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Video } from "@/lib/types";
import { loadVideos, saveVideos, newId, exportJSON, importJSON, fetchServer, pushServer } from "@/lib/storage";
import { deleteFolderHandle } from "@/lib/folderStorage";
import { STATUSES, DEFAULT_STATUS, isCalMode, statusLabel, type StageField, type CalMode } from "@/lib/config";
import { useI18n } from "@/lib/i18n";
import type { Draft } from "@/components/VideoFields";
import VideoList from "@/components/VideoList";
import VideoCards from "@/components/VideoCards";
import Calendar from "@/components/Calendar";
import EditModal from "@/components/EditModal";
import FolderModal from "@/components/FolderModal";
import RecordingsTab from "@/components/RecordingsTab";
import ConfirmDialog from "@/components/ConfirmDialog";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import {
  ListIcon, CalendarIcon, FolderIcon, DownloadIcon, UploadIcon, MenuIcon, CloseIcon, LogoIcon,
} from "@/components/icons";

type Tab = "list" | "calendar" | "recordings";
const TAB_HASH: Record<Tab, string> = { list: "#list", calendar: "#calendar", recordings: "#recordings" };

// the dialog either edits an existing item or creates a new one
type ModalState =
  | { mode: "edit"; id: string; initial: Draft }
  | { mode: "create"; initial: Draft }
  | null;

// device-local view preferences (not synced)
const DETAILS_KEY = "creatorTracker.details";
const CAL_MODE_KEY = "creatorTracker.calMode";

export default function Page() {
  const { t } = useI18n();
  const logoId = useId();
  const [videos, setVideos] = useState<Video[]>([]);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("list");
  const [modal, setModal] = useState<ModalState>(null);
  const [folderVideoId, setFolderVideoId] = useState<string | null>(null);
  // details mode (shoot / edit dates)
  const [details, setDetails] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(DETAILS_KEY) === "1";
  });
  const changeDetails = (on: boolean) => {
    setDetails(on);
    try { localStorage.setItem(DETAILS_KEY, on ? "1" : "0"); } catch { /* ignore */ }
  };
  // dates shown in the calendar (publish / production / all)
  const [calMode, setCalMode] = useState<CalMode>(() => {
    if (typeof window === "undefined") return "publish";
    const saved = localStorage.getItem(CAL_MODE_KEY);
    return isCalMode(saved) ? saved : "publish";
  });
  const changeCalMode = (m: CalMode) => {
    setCalMode(m);
    try { localStorage.setItem(CAL_MODE_KEY, m); } catch { /* ignore */ }
  };
  const [refDate, setRefDate] = useState<Date>(new Date());
  const [isMobile, setIsMobile] = useState(false);
  const [navOpen, setNavOpen] = useState(false); // mobile drawer
  const [syncOn, setSyncOn] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const pushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const applyingRemote = useRef(false); // suppresses the echo push of server-applied data
  const videosRev = useRef(0); // local change counter (did anything change during a refresh?)
  const videosPushing = useRef(0); // writes on their way to the server
  // local change: the counter bumps synchronously so an in-flight refresh can't overwrite it
  const editVideos = (fn: (prev: Video[]) => Video[]) => {
    videosRev.current++;
    setVideos(fn);
  };

  // mobile / desktop
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 760px)");
    setIsMobile(mq.matches);
    const onChange = () => setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // first load: from the server when sync is on, otherwise from localStorage
  useEffect(() => {
    const fromHash = (Object.keys(TAB_HASH) as Tab[]).find((k) => TAB_HASH[k] === window.location.hash);
    if (fromHash) setTab(fromHash);
    (async () => {
      const server = await fetchServer();
      if (server === "off") {
        setVideos(loadVideos());
        setSyncOn(false);
      } else if (server === null) {
        // the server is empty: seed it with this device's data
        const local = loadVideos();
        applyingRemote.current = true;
        setVideos(local);
        setSyncOn(true);
        pushServer(local);
      } else {
        applyingRemote.current = true;
        setVideos(server);
        saveVideos(server);
        setSyncOn(true);
      }
      setReady(true);
    })();
  }, []);

  // save changes: always to localStorage, and to the server (debounced) when sync is on
  useEffect(() => {
    if (!ready) return;
    saveVideos(videos);
    if (applyingRemote.current) {
      applyingRemote.current = false;
      return;
    }
    if (syncOn) {
      if (pushTimer.current) clearTimeout(pushTimer.current);
      pushTimer.current = setTimeout(() => {
        pushTimer.current = null;
        videosPushing.current++;
        pushServer(videos).finally(() => videosPushing.current--);
      }, 600);
    }
  }, [videos, ready, syncOn]);

  // refresh from the server when the tab becomes visible again (edits from other devices)
  useEffect(() => {
    if (!syncOn) return;
    const refresh = async () => {
      if (document.visibilityState !== "visible") return;
      // If a local change hasn't reached the server yet (pending or in flight), or something
      // changed while the request was running, the server's answer is stale — don't apply it.
      // (Closing the folder picker fires `focus`; a slow server answer would otherwise wipe
      // the folder that was just picked.)
      const busy = () => pushTimer.current !== null || videosPushing.current > 0;
      if (busy()) return;
      const rev = videosRev.current;
      const server = await fetchServer();
      if (Array.isArray(server) && rev === videosRev.current && !busy()) {
        applyingRemote.current = true;
        setVideos(server);
        saveVideos(server);
      }
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [syncOn]);

  useEffect(() => {
    if (ready) history.replaceState(null, "", TAB_HASH[tab]);
  }, [tab, ready]);

  const add = (draft: Draft) => {
    const v: Video = { ...draft, id: newId(), createdAt: Date.now() };
    editVideos((prev) => [v, ...prev]);
  };
  const update = (id: string, draft: Draft) =>
    editVideos((prev) => prev.map((v) => (v.id === id ? { ...v, ...draft } : v)));
  const remove = (id: string) => {
    editVideos((prev) => prev.filter((v) => v.id !== id));
    deleteFolderHandle(id);
  };
  // calendar drag and drop: only the dropped card's / chip's stage dates change
  // (both of them for a merged shoot + edit chip)
  const moveVideoDate = (id: string, fields: StageField[], iso: string) =>
    editVideos((prev) => prev.map((v) =>
      v.id === id ? { ...v, ...Object.fromEntries(fields.map((f) => [f, iso])) } : v));
  const setVideoFolder = (id: string, folder: string | undefined) =>
    editVideos((prev) => prev.map((v) => (v.id === id ? { ...v, folder } : v)));

  // themed confirmation dialog
  const [confirmState, setConfirmState] = useState<{
    message: string;
    confirmLabel?: string;
    danger: boolean;
    action: () => void;
  } | null>(null);
  const requestDelete = (v: Video) =>
    setConfirmState({ message: t.confirmDelete(v.name), action: () => remove(v.id), danger: true });

  const onModalSubmit = (draft: Draft) => {
    if (modal?.mode === "edit") update(modal.id, draft);
    else if (modal?.mode === "create") add(draft);
    setModal(null);
  };

  const editVideo = (v: Video) =>
    setModal({
      mode: "edit",
      id: v.id,
      initial: {
        date: v.date, type: v.type, status: v.status, name: v.name, tiktok: v.tiktok, instagram: v.instagram,
        shootDate: v.shootDate ?? null,
        editDate: v.editDate ?? null,
      },
    });

  const addOnDate = (iso: string | null) =>
    setModal({
      mode: "create",
      initial: { date: iso, type: "Video", status: DEFAULT_STATUS, name: "", tiktok: "none", instagram: "none" },
    });

  const onImport = async (file: File) => {
    try {
      const data = await importJSON(file);
      setConfirmState({
        message: t.backup.confirm(data.length),
        confirmLabel: t.backup.confirmButton,
        danger: false,
        action: () => editVideos(() => data),
      });
    } catch {
      alert(t.backup.readError);
    }
  };

  // switch tab + close the mobile drawer
  const goTab = (next: Tab) => {
    setTab(next);
    setNavOpen(false);
  };

  if (!ready) return null;

  const folderVideo = videos.find((v) => v.id === folderVideoId);

  return (
    <div className="app">
      <div className="mobile-topbar">
        <button className="burger" aria-label={t.nav.openMenu} onClick={() => setNavOpen(true)}>
          <MenuIcon width={20} height={20} />
        </button>
        <div className="mobile-brand">
          <LogoIcon id={`${logoId}-m`} width={22} height={22} />
          {t.app.name}
        </div>
      </div>

      {navOpen && <div className="sidebar-backdrop" onClick={() => setNavOpen(false)} />}

      <aside className={`sidebar ${navOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <LogoIcon id={logoId} width={30} height={30} />
          <div className="sidebar-brand-text">
            <span className="sidebar-title">{t.app.name}</span>
            <span className="sidebar-sub">{t.app.tagline}</span>
          </div>
          <button className="sidebar-close" aria-label={t.nav.closeMenu} onClick={() => setNavOpen(false)}>
            <CloseIcon width={18} height={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-group">
            <button className={`nav-item ${tab === "list" ? "active" : ""}`} onClick={() => goTab("list")}>
              <ListIcon width={17} height={17} /> {t.nav.list}
            </button>
            <button className={`nav-item ${tab === "calendar" ? "active" : ""}`} onClick={() => goTab("calendar")}>
              <CalendarIcon width={17} height={17} /> {t.nav.calendar}
            </button>
            {/* folder access needs the File System Access API (desktop Chrome / Edge) */}
            {!isMobile && (
              <button className={`nav-item ${tab === "recordings" ? "active" : ""}`} onClick={() => goTab("recordings")}>
                <FolderIcon width={17} height={17} /> {t.nav.folders}
              </button>
            )}
          </div>
        </nav>

        <div className="sidebar-footer">
          <LanguageSwitcher />
          <button className="btn ghost" title={t.backup.exportTitle} onClick={() => exportJSON(videos)}>
            <DownloadIcon width={15} height={15} /> <span className="lbl">{t.backup.export}</span>
          </button>
          <button className="btn ghost" title={t.backup.importTitle} onClick={() => fileRef.current?.click()}>
            <UploadIcon width={15} height={15} /> <span className="lbl">{t.backup.import}</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImport(f);
              e.target.value = "";
            }}
          />
        </div>
      </aside>

      <main className="main">
        {/* the calendar and the detailed list (extra date columns) use a bit more width */}
        <div className={`content${tab === "calendar" || (tab === "list" && details) ? " wide" : ""}`}>
        {tab === "list" ? (
          <>
            {isMobile ? (
              <VideoCards
                videos={videos}
                onCreate={() => addOnDate(null)}
                onEdit={editVideo}
                onDelete={requestDelete}
                details={details}
                onDetailsChange={changeDetails}
              />
            ) : (
              <VideoList
                videos={videos}
                onAdd={add}
                onUpdate={update}
                onDelete={requestDelete}
                onFolder={(v) => setFolderVideoId(v.id)}
                details={details}
                onDetailsChange={changeDetails}
              />
            )}
            <div className="legend">
              {STATUSES.map((s) => (
                <span className="item" key={s.id}>
                  <span className="swatch" style={{ background: s.color }} />
                  {statusLabel(t, s.id)}
                </span>
              ))}
            </div>
            <p className="hint">
              {isMobile ? t.list.hintMobile : t.list.hintDesktop} {syncOn ? t.list.synced : t.list.local}
            </p>
          </>
        ) : tab === "calendar" ? (
          <Calendar
            videos={videos}
            refDate={refDate}
            setRefDate={setRefDate}
            onSelect={editVideo}
            onAddDate={addOnDate}
            mode={calMode}
            onModeChange={changeCalMode}
            onMove={(v, fields, iso) => moveVideoDate(v.id, fields, iso)}
          />
        ) : (
          <RecordingsTab videos={videos} />
        )}
        </div>
      </main>

      {modal && (
        <EditModal
          initial={modal.initial}
          title={modal.mode === "edit" ? t.modal.editTitle : t.modal.createTitle}
          submitLabel={modal.mode === "edit" ? t.common.save : t.common.add}
          onSubmit={onModalSubmit}
          onClose={() => setModal(null)}
          details={details || (tab === "calendar" && calMode !== "publish")}
        />
      )}

      {folderVideo && (
        <FolderModal
          video={folderVideo}
          onChange={(folder) => setVideoFolder(folderVideo.id, folder)}
          onClose={() => setFolderVideoId(null)}
        />
      )}

      {confirmState && (
        <ConfirmDialog
          message={confirmState.message}
          confirmLabel={confirmState.confirmLabel}
          danger={confirmState.danger}
          onConfirm={() => {
            confirmState.action();
            setConfirmState(null);
          }}
          onClose={() => setConfirmState(null)}
        />
      )}
    </div>
  );
}
