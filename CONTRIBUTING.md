# Contributing

Thanks for helping out! Bug reports, translations and pull requests are all welcome.

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # must pass before you open a PR (it also type-checks everything)
```

The project has no test suite yet, so the build is the main check. If your change affects the UI, test it in a desktop browser and in a phone-sized window (the layout switches at 760px).

## Adding a language

1. Copy `lib/i18n/locales/en.ts` to `lib/i18n/locales/<code>.ts`. Use the primary language subtag as `<code>`, for example `pl` or `nl`.
2. Rename the export, and type it as `Messages` so the compiler checks every key:

   ```ts
   import type { Messages } from "../types";
   import { plural } from "../plural";

   const p = plural("pl");

   export const pl: Messages = { /* … */ };
   ```

3. Register the language in `lib/i18n/locales/index.ts` with its native name and a default BCP 47 tag for date formatting:

   ```ts
   { id: "pl", name: "Polski", intl: "pl-PL", messages: pl },
   ```

4. Run `npm run build`. It fails if any key is missing or has the wrong shape.

### Translation tips

- **Plurals:** use `p(n, { one: "# item", other: "# items" })`. `#` is replaced with the number. The available forms follow `Intl.PluralRules`. Russian, for example, also uses `few` and `many`.
- **Status labels** appear as small upper-case badges and in a narrow dropdown. Keep them under about 16 characters.
- **Stage labels** (`stage.*`) and **calendar buttons** (`calMode.*.label`, `calendar.week/month/year/today`) need to be short, ideally one word.
- **Don't translate** the app name or platform names (TikTok, Instagram, YouTube, Chrome, Edge).
- **Dates are formatted automatically.** Month and weekday names come from `Intl.DateTimeFormat`, so you don't need to translate them.
- **Right-to-left languages** (Arabic, Hebrew, …) aren't supported by the stylesheet yet. If you'd like to add one, please open an issue first.

## Code style

- TypeScript strict mode. Path alias `@/` points to the repository root.
- All styles live in `app/globals.css`, and colours are CSS custom properties. Reuse them rather than adding new hex values.
- No UI-text literals in components: add a key to `en.ts` and to every other locale instead.
- In `Calendar.tsx`, entries and cells are rendered by plain functions, not inner components. Inner components would remount on every render and break pointer capture during a drag.
