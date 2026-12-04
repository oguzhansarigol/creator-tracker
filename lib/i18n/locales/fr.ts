import type { Messages } from "../types";
import { plural } from "../plural";

const p = plural("fr");

//   = espace insécable (avant « ? ! : » et à l'intérieur des guillemets « »).
export const fr: Messages = {
  app: {
    name: "Creator Tracker",
    tagline: "Planificateur de contenu",
  },
  nav: {
    list: "Contenus",
    calendar: "Calendrier",
    folders: "Enregistrements",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    language: "Langue",
  },
  backup: {
    export: "Sauvegarder",
    exportTitle: "Télécharger une sauvegarde (JSON)",
    import: "Restaurer",
    importTitle: "Restaurer à partir d'une sauvegarde",
    confirm: (n: number) =>
      `${p(n, { one: "# élément sera importé", other: "# éléments seront importés" })} et la liste actuelle sera remplacée. Continuer ?`,
    confirmButton: "Importer",
    readError: "Impossible de lire le fichier. Veuillez choisir un fichier de sauvegarde valide.",
  },
  common: {
    save: "Enregistrer",
    add: "Ajouter",
    cancel: "Annuler",
    delete: "Supprimer",
    close: "Fermer",
    untitled: "(sans titre)",
    noDate: "sans date",
  },
  status: {
    published: "PUBLIÉ",
    planned: "PROGRAMMÉ",
    to_film: "À TOURNER",
    to_edit: "À MONTER",
    to_upload: "À IMPORTER",
    no_thumbnail: "SANS MINIATURE",
    no_subtitles: "SANS SOUS-TITRES",
  },
  type: {
    Video: "Horizontal",
    Shorts: "Vertical",
  },
  social: {
    posted: "Publié",
    "not-posted": "Non publié",
    scheduled: "Programmé",
    none: "—",
  },
  stage: {
    shootDate: "Tournage",
    editDate: "Montage",
    date: "Publication",
  },
  calMode: {
    publish: { label: "Publication", hint: "Dates de publication uniquement" },
    production: { label: "Production", hint: "Dates de tournage et de montage uniquement" },
    all: { label: "Tout", hint: "Dates de tournage, de montage et de publication" },
  },
  fields: {
    date: "Date",
    publishDate: "Date de publication",
    type: "Type",
    name: "Titre",
    namePlaceholder: "Titre de la vidéo...",
    status: "Statut",
    productionDates: "Dates de production",
  },
  modal: {
    editTitle: "Modifier le contenu",
    createTitle: "Ajouter un contenu",
  },
  confirmDelete: (name: string) =>
    name
      ? `Supprimer « ${name} » ? Cette action est irréversible.`
      : "Supprimer cet élément ? Cette action est irréversible.",
  list: {
    search: "Rechercher par titre...",
    allTypes: "Tous les types",
    allStatuses: "Tous les statuts",
    count: (n: number) => p(n, { one: "# élément", other: "# éléments" }),
    weekShort: "S",
    weekOfYear: "Semaine de l'année",
    week: (n: number, range: string) => `Semaine ${n} · ${range}`,
    newRow: "Nouveau contenu",
    newRowPlaceholder: "+ Saisissez un titre et appuyez sur Entrée...",
    dateTitle: (date: string) => `${date} — cliquez pour la modifier`,
    dateAdd: "Cliquez pour ajouter une date",
    dateChange: "Cliquez pour modifier la date",
    socialTitle: (platform: string, state: string) => `${platform} : ${state} — cliquez pour modifier`,
    folderLinked: (name: string) => `Dossier : ${name}`,
    chooseFolder: "Choisir un dossier",
    empty: "Aucun résultat. Vous pouvez ajouter un contenu depuis la première ligne.",
    emptyShort: "Aucun résultat.",
    addNew: "Ajouter un contenu",
    hintDesktop: "Cliquez sur une cellule pour la modifier directement. Utilisez la première ligne pour ajouter un contenu.",
    hintMobile: "Touchez une carte pour la modifier.",
    synced: "☁ Vos données sont synchronisées sur tous vos appareils.",
    local: "Les données sont stockées dans ce navigateur (sur cet appareil uniquement).",
  },
  details: {
    label: "Détails",
    title: "Afficher les dates de tournage et de montage",
  },
  calendar: {
    today: "Aujourd'hui",
    week: "Semaine",
    month: "Mois",
    year: "Année",
    modeGroup: "Dates à afficher",
    done: "(terminé)",
    cellTitle: "Cliquez pour ajouter un contenu ce jour-là",
    more: (n: number) => p(n, { one: "+# autre", other: "+# autres" }),
    moreTitle: "Ouvrir en vue semaine",
    hint: "Cliquez sur un jour pour ajouter un contenu et sur une carte pour la modifier. Faites glisser une carte (appui long sur téléphone) vers un autre jour pour changer sa date.",
  },
  folder: {
    choose: "Choisir un dossier",
    chooseAnother: "Choisir un autre dossier",
    back: "Retour",
    upTitle: "Dossier parent (bouton retour de la souris / Backspace)",
    itemCount: (n: number) => p(n, { one: "# élément", other: "# éléments" }),
    linkedTo: (name: string) => `Lié à : ${name}`,
    empty: "Ce dossier est vide.",
    loading: "Chargement...",
    unsupportedNamed: (name: string) => `Dossier : ${name}. Utilisez Chrome ou Edge pour voir son contenu.`,
    unsupported: "Utilisez Chrome ou Edge pour choisir un dossier.",
    notLinkedHere: (name: string) =>
      `Le dossier « ${name} » n'est pas lié sur cet appareil. Choisissez-le à nouveau ici pour l'afficher.`,
    needPermission: (name: string) =>
      `Le navigateur a besoin d'une autorisation de lecture pour afficher le dossier « ${name} ».`,
    error:
      "Impossible d'ouvrir le dossier. Il a peut-être été déplacé ou supprimé, ou son autorisation a été révoquée — vous pouvez le choisir à nouveau.",
    unlink: "Dissocier",
    allow: "Autoriser",
    videoEmpty: "Aucun dossier n'a encore été choisi pour ce contenu.",
  },
  recordings: {
    intro: "Parcourez le dossier où vous rangez vos enregistrements. Les sous-dossiers liés à une vidéo apparaissent en bleu.",
    empty: "Choisissez le dossier où vous rangez vos enregistrements. Il suffit de le faire une fois sur chaque appareil.",
  },
  login: {
    subtitle: "Saisissez votre mot de passe pour continuer",
    placeholder: "Mot de passe",
    error: "Mot de passe incorrect. Veuillez réessayer.",
    submitting: "Connexion...",
    submit: "Se connecter",
  },
};
