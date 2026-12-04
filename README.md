# Creator Tracker

**A free, open-source content calendar for YouTubers and short-form creators.** Plan, track and schedule your YouTube videos and your vertical Shorts, Reels and TikToks in one place, from the shoot and the edit to the publish date. There is no sign-up and no account, and your data stays in your browser. It is a simple alternative to a Notion content calendar template or a spreadsheet, and it is available in 10 languages.

![Calendar view](docs/calendar.png)

## Features

- **Content list.** Edit any cell in place, sort by any column, search and filter. Rows are grouped by ISO week, and items without a date stay on top.
- **Statuses with colours:** Published, Planned, Not filmed, To edit, To upload, No thumbnail and No subtitles.
- **Two formats:** horizontal (regular YouTube videos) and vertical (Shorts, Reels, TikTok). For vertical content, the TikTok and Instagram posting state is tracked too.
- **Production dates.** Turn on **Details** to plan the *shoot* and *edit* dates as well as the publish date.
- **Calendar.** Week, month and year views (weeks start on Monday). You can choose which dates it shows: *Publish*, *Production* or *All*.
- **Drag and drop.** Move a card to another day to reschedule it. It works with a mouse and with a long-press on touch screens.
- **Mobile layout.** On phones the list turns into cards, the menu becomes a drawer and the week view becomes a vertical day-by-day list.
- **Folders.** In desktop Chrome or Edge, you can link each video to a folder on your computer and browse its files. Links are stored on each device, so nothing is uploaded. The **Recordings** tab lets you browse your whole recordings folder.
- **Your data stays with you.** Data is saved in your browser's localStorage. **Back up** downloads a JSON file and **Restore** loads one.
- **Optional sync across devices** through Redis (free Upstash tier).
- **Optional password protection** for a deployment that is publicly reachable.
- **10 languages.** The app follows your browser language, and you can switch at any time.

| List (desktop) | Mobile |
|---|---|
| ![List view](docs/list.png) | ![Mobile view](docs/mobile.png) |

## Who is it for

- **YouTubers who publish both long videos and Shorts** and want one calendar for both.
- **Short-form creators** who post the same vertical video to YouTube Shorts, TikTok and Instagram Reels and want to see where it is already posted.
- **Creators who plan their shoot and edit days**, not only the publish date.
- **Anyone who does not want another account**, or to give a third-party tool access to their channel.

## FAQ

### Is Creator Tracker free?

Yes. It is free and open source under the [MIT license](LICENSE). There is no paid plan and no account. You run your own copy, on your computer or on a host such as Vercel (see [Deploying](#deploying)).

### Do I need to sign up or connect my YouTube account?

No. There are no accounts, and the app never connects to YouTube, TikTok or Instagram. You add your videos yourself and mark where each one is posted.

### Can it upload or auto-post my videos?

No. Creator Tracker is for planning and tracking, not publishing. You publish with each platform's own tools, then update the status here.

### Where is my data stored?

In your browser's localStorage, on your own device. Nothing is sent to a server unless you turn on the optional sync. **Back up** downloads your data as a JSON file, and **Restore** loads it back.

### Can I use it on my phone and my computer with the same data?

Yes, with the optional [sync across devices](#sync-across-devices), which uses a free Upstash Redis database. Without sync, each browser keeps its own copy.

### How is it different from a Notion content calendar or a spreadsheet?

It is built for video production, so there is no template or formula to set up. Every item has a shoot, edit and publish date and a status such as *Not filmed*, *To edit*, *To upload* or *No thumbnail*. Vertical videos also have a TikTok and Instagram posting state. The calendar shows all of these dates, and you can drag a card to another day to reschedule it.

### Does it work offline?

Your data is stored on your device, so editing does not depend on a server. To open the app with no internet connection at all, run it on your own computer (see [Getting started](#getting-started)).

## Languages

English · Türkçe · Español · Português · Deutsch · Français · Italiano · Русский · 日本語 · 한국어

On first visit the app picks the first of your browser's languages that it supports, and falls back to English. You can change it from the language picker in the sidebar. Month and weekday names and date formats come from the browser's `Intl` API, so they always match the selected language.

To add a language or improve a translation, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Getting started

Requirements: Node.js 20.9 or newer.

```bash
git clone https://github.com/oguzhansarigol/creator-tracker.git
cd creator-tracker
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build, including a full TypeScript type check |
| `npm run start` | Serve the production build |

## Deploying

It is a standard Next.js 16 app, so any Node host works. To deploy on [Vercel](https://vercel.com), import the repository and deploy. No configuration is needed.

With no environment variables, the app is open to anyone who has the URL, and the data stays in each visitor's own browser. The two optional features below change that.

### Password protection

Set `SITE_PASSWORD`. Visitors then see a login page, and a correct password stores a cookie that lasts one year. If the variable is not set, the gate is off, so local development never asks for a password. The gate is implemented in [`proxy.ts`](proxy.ts).

### Sync across devices

By default each browser keeps its own copy of the data. To see the same data on your phone and your computer, connect a Redis database:

1. In Vercel, open **Storage**, choose **Create Database**, then **Upstash for Redis** (the free plan is enough). Connect it to the project. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` for you.
2. Redeploy.

Other hosts work too. Set `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`, or a standard `REDIS_URL` (`redis://…`). See [`.env.example`](.env.example).

When sync is on, the hint below the list says *"☁ Your data is synced across all your devices."* Changes are saved to the server about 0.6 s after you stop editing. Other devices pick them up when you switch back to their tab. On the first sync, if the server is empty, it is filled with the data from the device you are using.

> ⚠️ Sync uses a single shared dataset. Combine it with `SITE_PASSWORD` unless you want everyone who has the URL to edit your list.

## Customising

- **Statuses, types and colours:** [`lib/config.ts`](lib/config.ts). Add a status id there, then add its label to every locale file. TypeScript lists any locale that is missing it.
- **Production stages:** add a date field to `Video` in [`lib/types.ts`](lib/types.ts), add one row to `STAGES` in `lib/config.ts`, and add a label in each locale.
- **Theme:** all colours are CSS custom properties at the top of [`app/globals.css`](app/globals.css).

## Project structure

```
app/
  page.tsx            the single-page app: state, tabs, persistence
  layout.tsx          root layout + I18nProvider
  login/              password page (only used when SITE_PASSWORD is set)
  api/videos/         GET / PUT for the optional Redis sync
  api/login/          sets the auth cookie
  globals.css         the whole stylesheet (no CSS framework)
components/
  VideoList.tsx       desktop table with inline editing
  VideoCards.tsx      mobile card list
  Calendar.tsx        week / month / year calendar with pointer-based drag and drop
  EditModal.tsx       add / edit dialog (VideoFields.tsx holds the fields)
  FolderBrowser.tsx   in-app folder browser (File System Access API)
  RecordingsTab.tsx   browse a recordings root folder
  LanguageSwitcher.tsx
lib/
  i18n/               provider, plural helper and locales/*.ts
  config.ts           statuses, types, stages, calendar modes
  dates.ts            Monday-based weeks, ISO week numbers, Intl date formatting
  storage.ts          localStorage, backups, server sync client
  serverStore.ts      Redis access (Upstash REST or redis:// TCP)
  folderStorage.ts    folder handles kept in IndexedDB
proxy.ts              optional password gate (Next.js 16 middleware)
```

## Tech

Next.js 16 (App Router) · React 19 · TypeScript · plain CSS. There are no UI or i18n libraries: the only runtime dependencies besides Next/React are the two Redis clients, and they are only used when sync is configured.

## License

[MIT](LICENSE)
