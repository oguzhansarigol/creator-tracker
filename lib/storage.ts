import type { Video, SocialState } from "./types";
import { DEFAULT_STATUS } from "./config";

const KEY = "creatorTracker.videos.v1";

const SOCIAL: SocialState[] = ["posted", "not-posted", "scheduled", "none"];

/** Status ids used by the original Turkish version of the app → current ids (for old backups) */
const LEGACY_STATUS: Record<string, string> = {
  YAYINLANDI: "published",
  PLANLANDI: "planned",
  CEKILMEDI: "to_film",
  EDITLENECEK: "to_edit",
  YUKLENECEK: "to_upload",
  THUMBNAIL_EKSIK: "no_thumbnail",
  ALTYAZI_EKSIK: "no_subtitles",
};

const str = (x: unknown): string | null => (typeof x === "string" && x ? x : null);

/** Makes one stored / imported record safe to use (fills defaults, maps legacy ids). */
function normalizeVideo(raw: unknown, i: number): Video | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const status = str(r.status) ?? DEFAULT_STATUS;
  const social = (x: unknown): SocialState => (SOCIAL.includes(x as SocialState) ? (x as SocialState) : "none");
  return {
    id: str(r.id) ?? newId(),
    date: str(r.date),
    shootDate: str(r.shootDate),
    editDate: str(r.editDate),
    type: r.type === "Shorts" ? "Shorts" : "Video",
    status: LEGACY_STATUS[status] ?? status,
    name: typeof r.name === "string" ? r.name : "",
    tiktok: social(r.tiktok),
    instagram: social(r.instagram),
    folder: str(r.folder) ?? undefined,
    createdAt: typeof r.createdAt === "number" ? r.createdAt : i,
  };
}

export function normalizeVideos(raw: unknown): Video[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeVideo).filter((v): v is Video => v !== null);
}

export function loadVideos(): Video[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(KEY);
    if (stored) return normalizeVideos(JSON.parse(stored));
  } catch {
    /* ignore */
  }
  return [];
}

export function saveVideos(videos: Video[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(videos));
  } catch {
    /* ignore (quota / private mode) */
  }
}

export function newId(): string {
  return `v-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

// --- Backups ---
export function exportJSON(videos: Video[]): void {
  const blob = new Blob([JSON.stringify(videos, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const d = new Date();
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  a.download = `creator-tracker-backup-${stamp}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importJSON(file: File): Promise<Video[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data: unknown = JSON.parse(String(reader.result));
        if (!Array.isArray(data)) throw new Error("Invalid backup file");
        resolve(normalizeVideos(data));
      } catch (e) {
        reject(e);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

// --- Optional server sync ---
/** "off" = no sync backend; null = server is empty; Video[] = server data */
export async function fetchServer(): Promise<Video[] | null | "off"> {
  try {
    const r = await fetch("/api/videos", { cache: "no-store" });
    if (!r.ok) return "off";
    const d = await r.json();
    if (!d.sync) return "off";
    return d.videos ? normalizeVideos(d.videos) : null;
  } catch {
    return "off";
  }
}

export async function pushServer(videos: Video[]): Promise<void> {
  try {
    await fetch("/api/videos", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videos }),
    });
  } catch {
    /* offline — the next change will try again */
  }
}
