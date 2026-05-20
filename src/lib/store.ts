import { createStore, createIndexes } from "tinybase";
import { createLocalPersister } from "tinybase/persisters/persister-browser";
import { nanoid } from "nanoid";

const STORE_KEY = "energy-focus-map/v1";

/**
 * The schema:
 *
 *   checkins:        a row per check-in
 *     timestamp      ms since epoch
 *     energy         1..10
 *     focus          1..10
 *     note           short freeform string
 *
 *   values:
 *     dailyTarget    target check-ins per day
 *     weekStart      0=Sun, 1=Mon
 */
export const store = createStore()
  .setTablesSchema({
    checkins: {
      timestamp: { type: "number" },
      energy: { type: "number" },
      focus: { type: "number" },
      note: { type: "string", default: "" },
    },
  })
  .setValuesSchema({
    dailyTarget: { type: "number", default: 4 },
    weekStart: { type: "number", default: 1 },
  });

/**
 * Indexes do the aggregation work. Each definition takes a function that
 * derives a "slice id" from a row — TinyBase keeps the index in sync as rows
 * change, so the UI hooks below stay reactive without any manual recompute.
 *
 *   byDate     YYYY-MM-DD     -> rows logged that day
 *   byHour     "0".."23"      -> rows logged in that hour (any day)
 *   byWeekday  "0".."6"       -> rows logged on that weekday (any week)
 */
export const indexes = createIndexes(store);

indexes.setIndexDefinition("byDate", "checkins", (getCell) => {
  const ts = getCell("timestamp") as number;
  return new Date(ts).toISOString().slice(0, 10);
});

indexes.setIndexDefinition("byHour", "checkins", (getCell) => {
  const ts = getCell("timestamp") as number;
  return String(new Date(ts).getHours());
});

indexes.setIndexDefinition("byWeekday", "checkins", (getCell) => {
  const ts = getCell("timestamp") as number;
  return String(new Date(ts).getDay());
});

// Persistence: localStorage to start. Swap for createIndexedDbPersister
// (from 'tinybase/persisters/persister-indexed-db') once you outgrow ~5MB.
const persister = createLocalPersister(store, STORE_KEY);
persister.startAutoLoad().then(() => persister.startAutoSave());

// ----- CRUD helpers -----

export function addCheckin(energy: number, focus: number, note = "") {
  store.setRow("checkins", nanoid(), {
    timestamp: Date.now(),
    energy,
    focus,
    note: note.trim(),
  });
}

export function deleteCheckin(id: string) {
  store.delRow("checkins", id);
}

// ----- Date helpers -----

export function todayKey(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10);
}

// ----- Devtools helpers (open the console and call seedDemo() / clearAll()) -----

/**
 * Seed ~30 days of plausible check-ins so the heatmap is meaningful before
 * you've actually used the app for two weeks. Patterns baked in:
 *   - weekday morning peak (9–11), afternoon dip (14–16), evening recovery
 *   - weekends shifted later, gentler
 */
export function seedDemoData(days = 30) {
  const now = Date.now();
  const oneDay = 24 * 60 * 60 * 1000;
  const hoursToSample = [8, 10, 12, 14, 16, 18, 20];

  for (let d = 0; d < days; d++) {
    const date = new Date(now - d * oneDay);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;

    for (const hour of hoursToSample) {
      // Skip some entries so the data is realistic (not every slot filled)
      if (Math.random() < 0.3) continue;
      const shifted = isWeekend ? hour + 2 : hour;
      const base = curve(shifted, isWeekend);
      const energy = clamp(Math.round(base + (Math.random() - 0.5) * 2), 1, 10);
      const focus = clamp(
        Math.round(base - 0.5 + (Math.random() - 0.5) * 2),
        1,
        10,
      );
      const ts = new Date(date);
      ts.setHours(hour, Math.floor(Math.random() * 60), 0, 0);
      store.setRow("checkins", nanoid(), {
        timestamp: ts.getTime(),
        energy,
        focus,
        note: "",
      });
    }
  }
}

function curve(hour: number, weekend: boolean) {
  // Rough chronotype: peak around 10, dip at 15, secondary peak at 18
  const peak1 = 8 - Math.abs(hour - 10) * 0.9;
  const peak2 = 6 - Math.abs(hour - 18) * 0.7;
  const dip = Math.abs(hour - 15) < 2 ? -1.5 : 0;
  const base = Math.max(peak1, peak2) + dip;
  return weekend ? base * 0.85 + 1 : base;
}

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

export function clearAllCheckins() {
  store.delTable("checkins");
}

if (typeof window !== "undefined") {
  (window as unknown as Record<string, unknown>).seedDemo = seedDemoData;
  (window as unknown as Record<string, unknown>).clearAll = clearAllCheckins;
}
