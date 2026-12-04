/**
 * Stored ids, kept as they are so saved data and backups still load.
 * The UI shows them as "Horizontal" / "Vertical" (type.* in the locales).
 */
export type VideoType = "Video" | "Shorts";

export type SocialState = "posted" | "not-posted" | "scheduled" | "none";

export type StatusId =
  | "published"
  | "planned"
  | "to_film"
  | "to_edit"
  | "to_upload"
  | "no_thumbnail"
  | "no_subtitles";

export interface Video {
  id: string;
  /** Publish date — ISO "YYYY-MM-DD", or null when not scheduled yet */
  date: string | null;
  /** Production stage dates (see STAGES in lib/config). Missing = not set. */
  shootDate?: string | null;
  editDate?: string | null;
  type: VideoType;
  /** a StatusId from STATUSES (lib/config); kept as string so unknown values survive */
  status: string;
  name: string;
  tiktok: SocialState;
  instagram: SocialState;
  /** name of the linked computer folder; its handle stays on the device (lib/folderStorage) */
  folder?: string;
  /** creation order, used as a tiebreaker so the newest item shows on top */
  createdAt: number;
}
