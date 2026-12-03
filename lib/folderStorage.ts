// Video folders: real computer folders chosen with the File System Access API.
// A handle is not JSON-serialisable and is device-local, so it is kept in IndexedDB;
// only the folder name (Video.folder) syncs with the rest of the data.

const DB_NAME = "creatorTracker.folders";
const STORE = "handles";

// parts missing from TypeScript's DOM typings
export type DirHandle = FileSystemDirectoryHandle & {
  queryPermission(d: { mode: "read" }): Promise<PermissionState>;
  requestPermission(d: { mode: "read" }): Promise<PermissionState>;
  values(): AsyncIterable<FileSystemDirectoryHandle | FileSystemFileHandle>;
};

declare global {
  interface Window {
    showDirectoryPicker?: (options: { mode: "read"; startIn?: "desktop" }) => Promise<DirHandle>;
  }
}

export interface FolderEntry {
  name: string;
  /** handle, when it is a subfolder */
  dir?: DirHandle;
  /** the file, when it is one (empty if it could not be read) */
  file?: File;
}

export function supportsFolderPicker(): boolean {
  return typeof window !== "undefined" && !!window.showDirectoryPicker;
}

/** Opens the folder picker; null when the user cancels */
export async function pickFolder(startIn?: "desktop"): Promise<DirHandle | null> {
  try {
    return await window.showDirectoryPicker!({ mode: "read", startIn });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") return null;
    throw e;
  }
}

/** Subfolders first, then files, sorted with the given locale */
export async function listFolder(dir: DirHandle, locale?: string): Promise<FolderEntry[]> {
  const out: FolderEntry[] = [];
  for await (const h of dir.values()) {
    if (/^(desktop\.ini|thumbs\.db)$/i.test(h.name)) continue; // Windows system files
    if (h.kind === "directory") {
      out.push({ name: h.name, dir: h as DirHandle });
    } else {
      // one broken shortcut must not break the whole listing
      const file = await h.getFile().catch(() => undefined);
      out.push({ name: h.name, file });
    }
  }
  return out.sort(
    (a, b) => Number(!a.dir) - Number(!b.dir) || a.name.localeCompare(b.name, locale),
  );
}

// --- Handle storage (IndexedDB, key: video id or "__recordings") ---
function withStore<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const open = indexedDB.open(DB_NAME, 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const req = run(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => { db.close(); resolve(req.result); };
      req.onerror = () => { db.close(); reject(req.error); };
    };
  });
}

export async function loadFolderHandle(key: string): Promise<DirHandle | undefined> {
  try {
    return await withStore<DirHandle | undefined>("readonly", (s) => s.get(key));
  } catch {
    return undefined;
  }
}

export async function saveFolderHandle(key: string, handle: DirHandle): Promise<void> {
  try {
    await withStore("readwrite", (s) => s.put(handle, key));
  } catch {
    /* ignore */
  }
}

export async function deleteFolderHandle(key: string): Promise<void> {
  try {
    await withStore("readwrite", (s) => s.delete(key));
  } catch {
    /* ignore */
  }
}
