import type { Messages } from "../types";
import { en } from "./en";
import { tr } from "./tr";
import { es } from "./es";
import { pt } from "./pt";
import { de } from "./de";
import { fr } from "./fr";
import { it } from "./it";
import { ru } from "./ru";
import { ja } from "./ja";
import { ko } from "./ko";

export interface LocaleDef {
  /** primary language subtag, matched against navigator.languages */
  id: string;
  /** native name shown in the language picker */
  name: string;
  /** BCP 47 tag used for date / number formatting when the browser gives no region */
  intl: string;
  messages: Messages;
}

/**
 * Registered languages. To add one: create `xx.ts` (copy en.ts, type it as `Messages`)
 * and add a row here — see CONTRIBUTING.md.
 */
export const LOCALES = [
  { id: "en", name: "English", intl: "en-US", messages: en },
  { id: "tr", name: "Türkçe", intl: "tr-TR", messages: tr },
  { id: "es", name: "Español", intl: "es-ES", messages: es },
  { id: "pt", name: "Português", intl: "pt-BR", messages: pt },
  { id: "de", name: "Deutsch", intl: "de-DE", messages: de },
  { id: "fr", name: "Français", intl: "fr-FR", messages: fr },
  { id: "it", name: "Italiano", intl: "it-IT", messages: it },
  { id: "ru", name: "Русский", intl: "ru-RU", messages: ru },
  { id: "ja", name: "日本語", intl: "ja-JP", messages: ja },
  { id: "ko", name: "한국어", intl: "ko-KR", messages: ko },
] as const satisfies readonly LocaleDef[];

export type Locale = (typeof LOCALES)[number]["id"];

export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(x: unknown): x is Locale {
  return LOCALES.some((l) => l.id === x);
}

export function getLocale(id: Locale): LocaleDef {
  return LOCALES.find((l) => l.id === id) ?? LOCALES[0];
}
