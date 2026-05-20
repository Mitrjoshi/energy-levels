# Energy & Focus Map

A local-first journal for tracking your energy and focus throughout the day.
Logs persist to your browser's localStorage — no account, no backend.

**Stack:** Vite · React · TypeScript · Tailwind · shadcn/ui · TinyBase

---

## Run it

```bash
npm install
npm run dev
```

Open <http://localhost:5173>. Tap the **+** button bottom-right to log a check-in.

To install on your phone: open the dev URL on your phone (same wifi, use your
machine's LAN IP), then "Add to Home Screen" from the browser menu.

---

## What's here (weekend 1)

```
src/
├── App.tsx                 — shell, mounts TodayView + QuickCheckin
├── main.tsx                — wraps everything in <Provider store indexes>
├── index.css               — Tailwind + shadcn CSS variables
├── lib/
│   ├── store.ts            — TinyBase store, schema, indexes, persister
│   └── utils.ts            — cn() helper for shadcn
└── components/
    ├── QuickCheckin.tsx    — bottom-sheet check-in flow (2 sliders + note)
    ├── TodayView.tsx       — today's check-ins + daily averages
    └── ui/                 — shadcn primitives (Button, Slider, Sheet, ...)
```

### TinyBase concepts in this scaffold

- **One table** (`checkins`) with typed schema via `setTablesSchema`.
- **Three indexes** (`byDate`, `byHour`, `byWeekday`) — derived slices that
  TinyBase keeps in sync as rows change.
- **`createLocalPersister`** auto-loads/saves to localStorage under
  `energy-focus-map/v1`.
- **`<Provider store indexes>`** in `main.tsx` makes both available to hooks.
- **Hooks** (`useTable`, `useRow`, `useSliceRowIds`) drive reactive UI.

---

## What to build next

### Weekend 2 — turn data into shape

- Hour-of-day line chart of avg energy and focus (use the `byHour` index).
- Last-7-days view with sparkline per day.
- Install `recharts` for the charts: `npm i recharts`.

### Weekend 3 — the chronotype heatmap

- Add a compound `byHourWeekday` index returning `` `${weekday}-${hour}` ``.
- Render a 7×24 grid with Tailwind, color intensity = average energy or focus.
- **Include sample size in the tooltip.** Cells with 1 reading lie to you.
- Generate auto-text insights from peaks ("Tue–Thu 9–11am is your peak focus").

### Weekend 4 — polish

- Notifications API for reminder times (and a service worker for PWA).
- Context tags on check-in: caffeine / slept poorly / exercised / etc.
- CSV export.
- Dark mode toggle (CSS variables already set up — just add a `.dark` toggle).

---

## Adding more shadcn components

`components.json` is configured, so you can run e.g.:

```bash
npx shadcn@latest add toast tabs popover dialog
```

…and they'll land in `src/components/ui/`.

---

## Defending the 5-second flow

The whole project dies if check-ins aren't fast. If you find yourself adding
fields to `QuickCheckin`, ask whether they could be a tag instead — chosen
post-hoc, not asked at log time.
