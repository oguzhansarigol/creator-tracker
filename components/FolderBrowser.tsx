"use client";

import { Fragment, useEffect, useState } from "react";
import {
  deleteFolderHandle, listFolder, loadFolderHandle, pickFolder, saveFolderHandle,
  supportsFolderPicker, type DirHandle, type FolderEntry,
} from "@/lib/folderStorage";
import { useI18n } from "@/lib/i18n";
import { ChevronLeft, FolderIcon } from "./icons";

interface Props {
  /** IndexedDB key of the handle */
  handleKey: string;
  /** synced folder name: shown while the folder isn't linked on this device */
  folderName?: string;
  /** where the OS folder picker opens */
  startIn?: "desktop";
  emptyText: string;
  /** subfolders shown in blue: folder name → title of the video it is linked to */
  linked?: Map<string, string>;
  /**
   * Browsing a fixed root (the Recordings tab): picking a folder that lives inside the open
   * root navigates to it instead of replacing the root, so you can always go back up.
   */
  keepRoot?: boolean;
  onChange?: (folder: string | undefined) => void;
}

type Status = "loading" | "none" | "permission" | "ready" | "error";

// types the browser can show by itself (others would download); html/svg are never opened
// because they would run on the app's origin
const VIEWABLE = /^(video\/(mp4|webm|ogg)|audio\/|image\/(png|jpeg|gif|webp|avif|bmp)$|application\/pdf)/;

export default function FolderBrowser({ handleKey, folderName, startIn, emptyText, linked, keepRoot, onChange }: Props) {
  const { t, intl } = useI18n();
  const [status, setStatus] = useState<Status>("loading");
  const [root, setRoot] = useState<DirHandle | null>(null);
  const [stack, setStack] = useState<DirHandle[]>([]); // from the root down to the open subfolder
  const [entries, setEntries] = useState<FolderEntry[]>([]);
  const canPick = supportsFolderPicker();

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    const units = ["KB", "MB", "GB", "TB"];
    let n = bytes;
    let i = -1;
    do { n /= 1024; i++; } while (n >= 1024 && i < units.length - 1);
    return `${n.toLocaleString(intl, { maximumFractionDigits: 1 })} ${units[i]}`;
  };

  const openStack = async (next: DirHandle[]) => {
    setStatus("loading");
    try {
      setEntries(await listFolder(next[next.length - 1], intl));
      setStack(next);
      setStatus("ready");
    } catch {
      setStatus("error"); // moved, deleted or permission revoked
    }
  };

  useEffect(() => {
    (async () => {
      const h = await loadFolderHandle(handleKey);
      if (!h) { setStatus("none"); return; }
      setRoot(h);
      if ((await h.queryPermission({ mode: "read" })) === "granted") openStack([h]);
      else setStatus("permission"); // permission can only be requested from a click
    })();
  }, [handleKey]);

  const pick = async () => {
    try {
      const h = await pickFolder(startIn);
      if (!h) return;
      if (keepRoot && root && status === "ready") {
        const path = await root.resolve(h).catch(() => null);
        if (path) {
          const next: DirHandle[] = [root];
          for (const name of path) {
            next.push((await next[next.length - 1].getDirectoryHandle(name)) as DirHandle);
          }
          openStack(next);
          return;
        }
      }
      await saveFolderHandle(handleKey, h);
      setRoot(h);
      onChange?.(h.name);
      openStack([h]);
    } catch {
      setStatus("error");
    }
  };

  const up = () => openStack(stack.slice(0, -1));

  // inside a subfolder the mouse "back" button and Backspace go up one level (like a file
  // explorer) instead of navigating the browser back; at the root the browser is left alone
  const inSub = status === "ready" && stack.length > 1;
  useEffect(() => {
    if (!inSub) return;
    const onMouse = (e: MouseEvent) => {
      if (e.button !== 3) return;
      e.preventDefault(); // Chrome navigates back on mouseup; stop it here
      if (e.type === "mouseup") up();
    };
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.key !== "Backspace" || target?.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      up();
    };
    window.addEventListener("mousedown", onMouse);
    window.addEventListener("mouseup", onMouse);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onMouse);
      window.removeEventListener("mouseup", onMouse);
      window.removeEventListener("keydown", onKey);
    };
  });

  const allow = async () => {
    if (!root) return;
    const state = await root.requestPermission({ mode: "read" }).catch(() => "denied");
    if (state === "granted") openStack([root]);
    else setStatus("error");
  };

  const unlink = async () => {
    await deleteFolderHandle(handleKey);
    setRoot(null);
    setStack([]);
    setEntries([]);
    onChange?.(undefined);
    setStatus("none");
  };

  // the blob URL is not revoked: a video playing in the new tab streams from it
  const openFile = (file: File) => window.open(URL.createObjectURL(file), "_blank");

  const pickLabel = root || folderName ? t.folder.chooseAnother : t.folder.choose;
  const crumbs = stack.map((d) => d.name).join(" / ");

  return (
    <>
      {status === "ready" && (
        <>
          <div className="folder-path">
            {stack.length > 1 && (
              <button className="btn ghost sm folder-up" title={t.folder.upTitle} onClick={up}>
                <ChevronLeft width={14} height={14} /> {t.folder.back}
              </button>
            )}
            <FolderIcon width={15} height={15} />
            {/* breadcrumbs are clickable: the first one returns to the root */}
            <span className="folder-crumbs" title={crumbs}>
              {stack.map((d, i) => (
                <Fragment key={i}>
                  {i > 0 && <span className="crumb-sep">/</span>}
                  {i < stack.length - 1 ? (
                    <button className="crumb" onClick={() => openStack(stack.slice(0, i + 1))}>{d.name}</button>
                  ) : (
                    <span className="crumb current">{d.name}</span>
                  )}
                </Fragment>
              ))}
            </span>
            <span className="folder-count">{t.folder.itemCount(entries.length)}</span>
          </div>
          <div className="folder-list">
            {entries.map((en) => {
              const dir = en.dir;
              const file = en.file;
              const linkedTo = dir && linked?.get(en.name);
              const action = dir
                ? () => openStack([...stack, dir])
                : file && VIEWABLE.test(file.type) ? () => openFile(file) : undefined;
              const label = (
                <>
                  {dir && <FolderIcon width={14} height={14} />}
                  <span className="folder-name" title={linkedTo ? t.folder.linkedTo(linkedTo) : en.name}>{en.name}</span>
                  {file && <span className="folder-size">{formatSize(file.size)}</span>}
                </>
              );
              return action ? (
                <button className={`folder-row action${linkedTo ? " linked" : ""}`} key={en.name} onClick={action}>{label}</button>
              ) : (
                <div className="folder-row" key={en.name}>{label}</div>
              );
            })}
            {entries.length === 0 && <div className="folder-note">{t.folder.empty}</div>}
          </div>
        </>
      )}

      {status === "loading" && <div className="folder-note">{t.folder.loading}</div>}

      {status === "none" && (
        <div className="folder-note">
          {!canPick
            ? folderName ? t.folder.unsupportedNamed(folderName) : t.folder.unsupported
            : folderName ? t.folder.notLinkedHere(folderName) : emptyText}
        </div>
      )}

      {status === "permission" && (
        <div className="folder-note">{t.folder.needPermission(root?.name ?? "")}</div>
      )}

      {status === "error" && <div className="folder-note">{t.folder.error}</div>}

      <div className="footer">
        {(root || folderName) && (
          <button className="btn ghost" onClick={unlink} style={{ marginRight: "auto" }}>
            {t.folder.unlink}
          </button>
        )}
        {status === "permission" && (
          <button className="btn primary" onClick={allow}>{t.folder.allow}</button>
        )}
        {canPick && status !== "loading" && (
          <button className={`btn ${status === "none" || status === "error" ? "primary" : "ghost"}`} onClick={pick}>
            {pickLabel}
          </button>
        )}
      </div>
    </>
  );
}
