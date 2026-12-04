import type { Messages } from "../types";
import { plural } from "../plural";

const p = plural("it");

export const it: Messages = {
  app: {
    name: "Creator Tracker",
    tagline: "Pianificatore di contenuti",
  },
  nav: {
    list: "Contenuti",
    calendar: "Calendario",
    folders: "Registrazioni",
    openMenu: "Apri menu",
    closeMenu: "Chiudi menu",
    language: "Lingua",
  },
  backup: {
    export: "Backup",
    exportTitle: "Scarica un backup (JSON)",
    import: "Ripristina",
    importTitle: "Ripristina da un file di backup",
    confirm: (n: number) =>
      `${p(n, { one: "Verrà importato # elemento", other: "Verranno importati # elementi" })} e l'elenco attuale verrà sostituito. Vuoi continuare?`,
    confirmButton: "Importa",
    readError: "Impossibile leggere il file. Scegli un file di backup valido.",
  },
  common: {
    save: "Salva",
    add: "Aggiungi",
    cancel: "Annulla",
    delete: "Elimina",
    close: "Chiudi",
    untitled: "(senza titolo)",
    noDate: "senza data",
  },
  status: {
    published: "PUBBLICATO",
    planned: "PROGRAMMATO",
    to_film: "DA GIRARE",
    to_edit: "DA MONTARE",
    to_upload: "DA CARICARE",
    no_thumbnail: "SENZA MINIATURA",
    no_subtitles: "SENZA SOTTOTITOLI",
  },
  type: {
    Video: "Orizzontale",
    Shorts: "Verticale",
  },
  social: {
    posted: "Pubblicato",
    "not-posted": "Non pubblicato",
    scheduled: "Programmato",
    none: "—",
  },
  stage: {
    shootDate: "Riprese",
    editDate: "Montaggio",
    date: "Uscita",
  },
  calMode: {
    publish: { label: "Uscita", hint: "Solo le date di pubblicazione" },
    production: { label: "Produzione", hint: "Solo le date di riprese e montaggio" },
    all: { label: "Tutto", hint: "Date di riprese, montaggio e pubblicazione" },
  },
  fields: {
    date: "Data",
    publishDate: "Data di pubblicazione",
    type: "Tipo",
    name: "Titolo",
    namePlaceholder: "Titolo del video...",
    status: "Stato",
    productionDates: "Date di produzione",
  },
  modal: {
    editTitle: "Modifica contenuto",
    createTitle: "Aggiungi nuovo contenuto",
  },
  confirmDelete: (name: string) =>
    name
      ? `Eliminare «${name}»? L'operazione non può essere annullata.`
      : "Eliminare questo elemento? L'operazione non può essere annullata.",
  list: {
    search: "Cerca per titolo...",
    allTypes: "Tutti i tipi",
    allStatuses: "Tutti gli stati",
    count: (n: number) => p(n, { one: "# elemento", other: "# elementi" }),
    weekShort: "S",
    weekOfYear: "Settimana dell'anno",
    week: (n: number, range: string) => `Settimana ${n} · ${range}`,
    newRow: "Nuovo contenuto",
    newRowPlaceholder: "+ Scrivi un nuovo titolo e premi Invio...",
    dateTitle: (date: string) => `${date} — clicca per cambiarla`,
    dateAdd: "Clicca per aggiungere una data",
    dateChange: "Clicca per cambiare la data",
    socialTitle: (platform: string, state: string) => `${platform}: ${state} — clicca per cambiare`,
    folderLinked: (name: string) => `Cartella: ${name}`,
    chooseFolder: "Scegli cartella",
    empty: "Nessun risultato. Puoi aggiungere contenuti dalla prima riga.",
    emptyShort: "Nessun risultato.",
    addNew: "Aggiungi nuovo contenuto",
    hintDesktop: "Clicca su una cella per modificarla direttamente. Usa la prima riga per aggiungere nuovi contenuti.",
    hintMobile: "Tocca una scheda per modificarla.",
    synced: "☁ I tuoi dati sono sincronizzati su tutti i tuoi dispositivi.",
    local: "I dati sono salvati in questo browser (solo su questo dispositivo).",
  },
  details: {
    label: "Dettagli",
    title: "Mostra le date di riprese e montaggio",
  },
  calendar: {
    today: "Oggi",
    week: "Settimana",
    month: "Mese",
    year: "Anno",
    modeGroup: "Date da mostrare",
    done: "(completato)",
    cellTitle: "Clicca per aggiungere un contenuto in questo giorno",
    more: (n: number) => p(n, { one: "+# altro", other: "+# altri" }),
    moreTitle: "Apri nella vista settimanale",
    hint: "Clicca su un giorno per aggiungere un contenuto e su una scheda per modificarla. Trascina una scheda (tieni premuto sul telefono) su un altro giorno per cambiarne la data.",
  },
  folder: {
    choose: "Scegli cartella",
    chooseAnother: "Scegli un'altra cartella",
    back: "Indietro",
    upTitle: "Cartella superiore (tasto indietro del mouse / Backspace)",
    itemCount: (n: number) => p(n, { one: "# elemento", other: "# elementi" }),
    linkedTo: (name: string) => `Collegata a: ${name}`,
    empty: "Questa cartella è vuota.",
    loading: "Caricamento...",
    unsupportedNamed: (name: string) => `Cartella: ${name}. Usa Chrome o Edge per vederne il contenuto.`,
    unsupported: "Usa Chrome o Edge per scegliere una cartella.",
    notLinkedHere: (name: string) =>
      `La cartella «${name}» non è collegata su questo dispositivo. Sceglila di nuovo qui per vederla.`,
    needPermission: (name: string) =>
      `Il browser ha bisogno dell'autorizzazione di lettura per mostrare la cartella «${name}».`,
    error:
      "Impossibile aprire la cartella. Potrebbe essere stata spostata o eliminata, oppure l'autorizzazione è stata revocata — puoi sceglierla di nuovo.",
    unlink: "Scollega",
    allow: "Consenti",
    videoEmpty: "Non è ancora stata scelta una cartella per questo contenuto.",
  },
  recordings: {
    intro: "Sfoglia la cartella in cui tieni le tue registrazioni. Le sottocartelle collegate a un video sono mostrate in blu.",
    empty: "Scegli la cartella in cui tieni le tue registrazioni. Basta farlo una volta su ogni dispositivo.",
  },
  login: {
    subtitle: "Inserisci la password per continuare",
    placeholder: "Password",
    error: "Password errata. Riprova.",
    submitting: "Accesso in corso...",
    submit: "Accedi",
  },
};
