import type { VideoType, SocialState, StatusId } from "./types";
import type { Messages } from "./i18n/types";

/*
 * Domain configuration: ids and colours live here, labels live in the locale files
 * (lib/i18n/locales/*.ts). To add a status: add its id to `StatusId`, a row below
 * and a label in every locale (TypeScript will point out the missing ones).
 */

export interface StatusDef {
  id: StatusId;
  color: string;
}

export const STATUSES: StatusDef[] = [
  { id: "published", color: "#3fb950" }, // green
  { id: "planned", color: "#3794ff" }, // blue
  { id: "to_film", color: "#f85149" }, // red
  { id: "to_edit", color: "#d18616" }, // orange
  { id: "to_upload", color: "#e3b341" }, // yellow
  { id: "no_thumbnail", color: "#db8b00" }, // amber
  { id: "no_subtitles", color: "#f778ba" }, // pink
];

/** status of a newly created item */
export const DEFAULT_STATUS: StatusId = "to_film";

const STATUS_MAP = new Map<string, StatusDef>(STATUSES.map((s) => [s.id, s]));

export function isStatusId(id: string): id is StatusId {
  return STATUS_MAP.has(id);
}

export function getStatus(id: string): { id: string; color: string } {
  return STATUS_MAP.get(id) ?? { id, color: "#cccccc" };
}

export function statusLabel(t: Messages, id: string): string {
  return isStatusId(id) ? t.status[id] : id;
}

export const TYPES: { id: VideoType; color: string }[] = [
  { id: "Video", color: "#00b0f0" }, // blue
  { id: "Shorts", color: "#ff6fa5" }, // pink
];

export function getType(id: string) {
  return TYPES.find((t) => t.id === id) ?? TYPES[0];
}

export function typeLabel(t: Messages, id: VideoType): string {
  return t.type[id];
}

/**
 * Production stages: each one is a date field on Video (`id` = field name).
 * `date` is the publish date; the others are only shown in "Details" mode.
 * To add a stage: add the field to Video, a row here and a label in every locale.
 */
export type StageField = "shootDate" | "editDate" | "date";

export interface StageDef {
  id: StageField;
  color: string;
  /** the stage counts as done once the status leaves this list */
  pending?: StatusId[];
  /** only applies to the Video type (hidden for Shorts) */
  videoOnly?: boolean;
}

export const STAGES: StageDef[] = [
  { id: "shootDate", color: "#f85149", pending: ["to_film"] },
  { id: "editDate", color: "#d18616", pending: ["to_film", "to_edit"] },
  { id: "date", color: "#3fb950" },
];

export const PUBLISH_STAGE = STAGES[STAGES.length - 1];
/** stages other than publishing (shown in details mode) */
export const DETAIL_STAGES = STAGES.filter((s) => s.id !== "date");

export function stageLabel(t: Messages, id: StageField): string {
  return t.stage[id];
}

/** stages that apply to the type (`videoOnly` ones are skipped for Shorts) */
export function stagesFor(type: VideoType, list: StageDef[] = STAGES): StageDef[] {
  return list.filter((s) => !s.videoOnly || type === "Video");
}

/** Has the item's status moved past this stage? (e.g. "to_edit" means filming is done) */
export function stageDone(stage: StageDef, statusId: string): boolean {
  return !!stage.pending && !(stage.pending as string[]).includes(statusId);
}

/** Which dates the calendar shows: publish cards, production (shoot / edit) chips, or both */
export type CalMode = "publish" | "production" | "all";
export const CAL_MODES: CalMode[] = ["publish", "production", "all"];
export function isCalMode(x: unknown): x is CalMode {
  return CAL_MODES.includes(x as CalMode);
}

export const SOCIAL_STATES: { id: SocialState; color: string }[] = [
  { id: "posted", color: "#3fb950" },
  { id: "not-posted", color: "#f85149" },
  { id: "scheduled", color: "#3794ff" },
  { id: "none", color: "#5a5a5a" },
];

export function getSocial(id: SocialState) {
  return SOCIAL_STATES.find((s) => s.id === id) ?? SOCIAL_STATES[3];
}

export function socialLabel(t: Messages, id: SocialState): string {
  return t.social[id] ?? t.social.none;
}
