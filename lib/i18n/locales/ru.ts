import type { Messages } from "../types";
import { plural } from "../plural";

const p = plural("ru");

export const ru: Messages = {
  app: {
    name: "Creator Tracker",
    tagline: "Планировщик контента",
  },
  nav: {
    list: "Контент",
    calendar: "Календарь",
    folders: "Исходники",
    openMenu: "Открыть меню",
    closeMenu: "Закрыть меню",
    language: "Язык",
  },
  backup: {
    export: "Экспорт",
    exportTitle: "Скачать резервную копию (JSON)",
    import: "Импорт",
    importTitle: "Восстановить из резервной копии",
    confirm: (n: number) =>
      `Импортировать ${p(n, {
        one: "# запись",
        few: "# записи",
        many: "# записей",
        other: "# записи",
      })}? Текущий список будет заменён.`,
    confirmButton: "Импортировать",
    readError: "Не удалось прочитать файл. Выберите корректный файл резервной копии.",
  },
  common: {
    save: "Сохранить",
    add: "Добавить",
    cancel: "Отмена",
    delete: "Удалить",
    close: "Закрыть",
    untitled: "(без названия)",
    noDate: "без даты",
  },
  status: {
    published: "ОПУБЛИКОВАНО",
    planned: "ЗАПЛАНИРОВАНО",
    to_film: "НЕ СНЯТО",
    to_edit: "НЕ СМОНТИРОВАНО",
    to_upload: "НЕ ЗАГРУЖЕНО",
    no_thumbnail: "НЕТ ПРЕВЬЮ",
    no_subtitles: "НЕТ СУБТИТРОВ",
  },
  type: {
    Video: "Горизонталь",
    Shorts: "Вертикаль",
  },
  social: {
    posted: "Опубликовано",
    "not-posted": "Не опубликовано",
    scheduled: "Запланировано",
    none: "—",
  },
  stage: {
    shootDate: "Съёмка",
    editDate: "Монтаж",
    date: "Публикация",
  },
  calMode: {
    publish: { label: "Публикация", hint: "Только даты публикации" },
    production: { label: "Производство", hint: "Только даты съёмки и монтажа" },
    all: { label: "Все", hint: "Даты съёмки, монтажа и публикации" },
  },
  fields: {
    date: "Дата",
    publishDate: "Дата публикации",
    type: "Тип",
    name: "Название",
    namePlaceholder: "Название видео...",
    status: "Статус",
    productionDates: "Даты производства",
  },
  modal: {
    editTitle: "Редактировать контент",
    createTitle: "Добавить контент",
  },
  confirmDelete: (name: string) =>
    name
      ? `Удалить «${name}»? Это действие нельзя отменить.`
      : "Удалить эту запись? Это действие нельзя отменить.",
  list: {
    search: "Поиск по названию...",
    allTypes: "Все типы",
    allStatuses: "Все статусы",
    count: (n: number) => p(n, { one: "# запись", few: "# записи", many: "# записей", other: "# записи" }),
    weekShort: "Н",
    weekOfYear: "Неделя года",
    week: (n: number, range: string) => `Неделя ${n} · ${range}`,
    newRow: "Новая запись",
    newRowPlaceholder: "+ Введите название и нажмите Enter...",
    dateTitle: (date: string) => `${date} — нажмите, чтобы изменить`,
    dateAdd: "Нажмите, чтобы добавить дату",
    dateChange: "Нажмите, чтобы изменить дату",
    socialTitle: (platform: string, state: string) => `${platform}: ${state} — нажмите, чтобы изменить`,
    folderLinked: (name: string) => `Папка: ${name}`,
    chooseFolder: "Выбрать папку",
    empty: "Ничего не найдено. Добавить контент можно в верхней строке.",
    emptyShort: "Ничего не найдено.",
    addNew: "Добавить контент",
    hintDesktop: "Нажмите на любую ячейку, чтобы изменить её прямо в таблице. Новый контент добавляется в верхней строке.",
    hintMobile: "Нажмите на карточку, чтобы изменить её.",
    synced: "☁ Данные синхронизируются на всех ваших устройствах.",
    local: "Данные хранятся в этом браузере (только на этом устройстве).",
  },
  details: {
    label: "Подробно",
    title: "Показать даты съёмки и монтажа",
  },
  calendar: {
    today: "Сегодня",
    week: "Неделя",
    month: "Месяц",
    year: "Год",
    modeGroup: "Какие даты показывать",
    done: "(готово)",
    cellTitle: "Нажмите, чтобы добавить контент на этот день",
    more: (n: number) => `ещё ${n}`,
    moreTitle: "Открыть в виде недели",
    hint: "Нажмите на день, чтобы добавить контент, или на карточку, чтобы изменить её. Чтобы перенести дату, перетащите карточку на другой день (на телефоне — после долгого нажатия).",
  },
  folder: {
    choose: "Выбрать папку",
    chooseAnother: "Выбрать другую папку",
    back: "Назад",
    upTitle: "Родительская папка (кнопка мыши «Назад» / Backspace)",
    itemCount: (n: number) =>
      p(n, { one: "# элемент", few: "# элемента", many: "# элементов", other: "# элемента" }),
    linkedTo: (name: string) => `Привязано к: ${name}`,
    empty: "Папка пуста.",
    loading: "Загрузка...",
    unsupportedNamed: (name: string) => `Папка: ${name}. Чтобы увидеть её содержимое, откройте сайт в Chrome или Edge.`,
    unsupported: "Чтобы выбрать папку, откройте сайт в Chrome или Edge.",
    notLinkedHere: (name: string) =>
      `Папка «${name}» не привязана на этом устройстве. Выберите её здесь ещё раз, чтобы увидеть содержимое.`,
    needPermission: (name: string) => `Чтобы показать папку «${name}», браузеру нужно разрешение на чтение.`,
    error:
      "Не удалось открыть папку. Возможно, её переместили или удалили либо отозвали разрешение — выберите её заново.",
    unlink: "Отвязать",
    allow: "Разрешить",
    videoEmpty: "Для этого контента папка ещё не выбрана.",
  },
  recordings: {
    intro: "Здесь можно просматривать папку с вашими исходниками. Подпапки, привязанные к видео, выделены синим.",
    empty: "Выберите папку, где хранятся ваши исходники. На каждом устройстве это нужно сделать только один раз.",
  },
  login: {
    subtitle: "Введите пароль, чтобы продолжить",
    placeholder: "Пароль",
    error: "Неверный пароль. Попробуйте ещё раз.",
    submitting: "Вход...",
    submit: "Войти",
  },
};
