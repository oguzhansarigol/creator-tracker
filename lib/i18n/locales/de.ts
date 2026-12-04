import type { Messages } from "../types";
import { plural } from "../plural";

const p = plural("de");

export const de: Messages = {
  app: {
    name: "Creator Tracker",
    tagline: "Content-Planer",
  },
  nav: {
    list: "Inhalte",
    calendar: "Kalender",
    folders: "Aufnahmen",
    openMenu: "Menü öffnen",
    closeMenu: "Menü schließen",
    language: "Sprache",
  },
  backup: {
    export: "Sichern",
    exportTitle: "Backup herunterladen (JSON)",
    import: "Wiederherstellen",
    importTitle: "Aus einer Backup-Datei wiederherstellen",
    confirm: (n: number) =>
      `${p(n, {
        one: "# Eintrag wird importiert und ersetzt",
        other: "# Einträge werden importiert und ersetzen",
      })} die aktuelle Liste. Fortfahren?`,
    confirmButton: "Importieren",
    readError: "Die Datei konnte nicht gelesen werden. Bitte wähle eine gültige Backup-Datei.",
  },
  common: {
    save: "Speichern",
    add: "Hinzufügen",
    cancel: "Abbrechen",
    delete: "Löschen",
    close: "Schließen",
    untitled: "(ohne Titel)",
    noDate: "ohne Datum",
  },
  status: {
    published: "VERÖFFENTLICHT",
    planned: "GEPLANT",
    to_film: "NICHT GEDREHT",
    to_edit: "SCHNITT OFFEN",
    to_upload: "UPLOAD OFFEN",
    no_thumbnail: "KEIN THUMBNAIL",
    no_subtitles: "KEINE UNTERTITEL",
  },
  type: {
    Video: "Horizontal",
    Shorts: "Vertikal",
  },
  social: {
    posted: "Gepostet",
    "not-posted": "Nicht gepostet",
    scheduled: "Geplant",
    none: "—",
  },
  stage: {
    shootDate: "Dreh",
    editDate: "Schnitt",
    date: "Release",
  },
  calMode: {
    publish: { label: "Release", hint: "Nur Veröffentlichungstermine" },
    production: { label: "Produktion", hint: "Nur Dreh- und Schnitttermine" },
    all: { label: "Alle", hint: "Dreh-, Schnitt- und Veröffentlichungstermine" },
  },
  fields: {
    date: "Datum",
    publishDate: "Release-Datum",
    type: "Typ",
    name: "Titel",
    namePlaceholder: "Videotitel...",
    status: "Status",
    productionDates: "Produktionstermine",
  },
  modal: {
    editTitle: "Inhalt bearbeiten",
    createTitle: "Neuen Inhalt hinzufügen",
  },
  confirmDelete: (name: string) =>
    name
      ? `„${name}“ löschen? Das kann nicht rückgängig gemacht werden.`
      : "Diesen Eintrag löschen? Das kann nicht rückgängig gemacht werden.",
  list: {
    search: "Nach Titel suchen...",
    allTypes: "Alle Typen",
    allStatuses: "Alle Status",
    count: (n: number) => p(n, { one: "# Eintrag", other: "# Einträge" }),
    weekShort: "KW",
    weekOfYear: "Kalenderwoche",
    week: (n: number, range: string) => `KW ${n} · ${range}`,
    newRow: "Neuer Inhalt",
    newRowPlaceholder: "+ Neuen Titel eingeben und Enter drücken...",
    dateTitle: (date: string) => `${date} – zum Ändern klicken`,
    dateAdd: "Klicken, um ein Datum hinzuzufügen",
    dateChange: "Klicken, um das Datum zu ändern",
    socialTitle: (platform: string, state: string) => `${platform}: ${state} – zum Ändern klicken`,
    folderLinked: (name: string) => `Ordner: ${name}`,
    chooseFolder: "Ordner wählen",
    empty: "Keine Ergebnisse. Neue Inhalte kannst du in der obersten Zeile hinzufügen.",
    emptyShort: "Keine Ergebnisse.",
    addNew: "Neuen Inhalt hinzufügen",
    hintDesktop: "Klicke auf eine Zelle, um sie direkt zu bearbeiten. Neue Inhalte fügst du in der obersten Zeile hinzu.",
    hintMobile: "Tippe auf eine Karte, um sie zu bearbeiten.",
    synced: "☁ Deine Daten werden auf all deinen Geräten synchronisiert.",
    local: "Die Daten werden in diesem Browser gespeichert (nur auf diesem Gerät).",
  },
  details: {
    label: "Details",
    title: "Dreh- und Schnitttermine anzeigen",
  },
  calendar: {
    today: "Heute",
    week: "Woche",
    month: "Monat",
    year: "Jahr",
    modeGroup: "Angezeigte Termine",
    done: "(erledigt)",
    cellTitle: "Klicken, um an diesem Tag Inhalte hinzuzufügen",
    more: (n: number) => `+${n} weitere`,
    moreTitle: "In der Wochenansicht öffnen",
    hint: "Klicke auf einen Tag, um Inhalte hinzuzufügen, und auf eine Karte, um sie zu bearbeiten. Ziehe eine Karte (auf dem Handy lange gedrückt halten) auf einen anderen Tag, um ihr Datum zu ändern.",
  },
  folder: {
    choose: "Ordner wählen",
    chooseAnother: "Anderen Ordner wählen",
    back: "Zurück",
    upTitle: "Übergeordneter Ordner (Maus-Zurück-Taste / Backspace)",
    itemCount: (n: number) => p(n, { one: "# Element", other: "# Elemente" }),
    linkedTo: (name: string) => `Verknüpft mit: ${name}`,
    empty: "Dieser Ordner ist leer.",
    loading: "Wird geladen...",
    unsupportedNamed: (name: string) => `Ordner: ${name}. Nutze Chrome oder Edge, um den Inhalt zu sehen.`,
    unsupported: "Nutze Chrome oder Edge, um einen Ordner zu wählen.",
    notLinkedHere: (name: string) =>
      `Der Ordner „${name}“ ist auf diesem Gerät nicht verknüpft. Wähle ihn hier erneut aus, um ihn zu sehen.`,
    needPermission: (name: string) =>
      `Der Browser braucht eine Leseberechtigung, um den Ordner „${name}“ anzuzeigen.`,
    error:
      "Der Ordner konnte nicht geöffnet werden. Vielleicht wurde er verschoben oder gelöscht oder die Berechtigung wurde entzogen – du kannst ihn erneut auswählen.",
    unlink: "Verknüpfung lösen",
    allow: "Zulassen",
    videoEmpty: "Für diesen Inhalt wurde noch kein Ordner gewählt.",
  },
  recordings: {
    intro:
      "Durchsuche den Ordner, in dem du deine Aufnahmen speicherst. Unterordner, die mit einem Video verknüpft sind, werden blau angezeigt.",
    empty: "Wähle den Ordner, in dem du deine Aufnahmen speicherst. Das ist auf jedem Gerät nur einmal nötig.",
  },
  login: {
    subtitle: "Gib dein Passwort ein, um fortzufahren",
    placeholder: "Passwort",
    error: "Falsches Passwort. Bitte versuche es erneut.",
    submitting: "Anmeldung läuft...",
    submit: "Anmelden",
  },
};
