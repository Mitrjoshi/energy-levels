import * as React from "react"
import { useSliceRowIds, useRow, useTable } from "tinybase/ui-react"
import { Card, CardContent } from "@/components/ui/card"
import { todayKey, deleteCheckin } from "@/lib/store"
import { X } from "lucide-react"

export function TodayView() {
  // Reactive: re-renders when the byDate slice for today changes
  const todayRowIds = useSliceRowIds("byDate", todayKey())
  const allCheckins = useTable("checkins")

  const sortedIds = React.useMemo(
    () =>
      [...todayRowIds].sort(
        (a, b) =>
          ((allCheckins[b]?.timestamp as number) ?? 0) -
          ((allCheckins[a]?.timestamp as number) ?? 0)
      ),
    [todayRowIds, allCheckins]
  )

  const avgEnergy = average(
    sortedIds.map((id) => allCheckins[id]?.energy as number)
  )
  const avgFocus = average(
    sortedIds.map((id) => allCheckins[id]?.focus as number)
  )

  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  })

  return (
    <div className="space-y-10">
      <header className="space-y-1">
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Today
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-tight">
          {todayLabel}
        </h1>
      </header>

      {sortedIds.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <AveragePill label="Energy" value={avgEnergy} />
          <AveragePill label="Focus" value={avgFocus} />
        </div>
      )}

      <section className="space-y-2">
        {sortedIds.length === 0 ? (
          <EmptyState />
        ) : (
          sortedIds.map((id) => <CheckinRow key={id} id={id} />)
        )}
      </section>
    </div>
  )
}

function AveragePill({ label, value }: { label: string; value: number }) {
  return (
    <Card className="bg-card/70 backdrop-blur border-border/70">
      <CardContent className="p-5">
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {label} · avg
        </p>
        <p className="font-display text-4xl font-light tabular-nums mt-2 leading-none">
          {value.toFixed(1)}
        </p>
      </CardContent>
    </Card>
  )
}

function CheckinRow({ id }: { id: string }) {
  const row = useRow("checkins", id)
  if (!row || !row.timestamp) return null

  const time = new Date(row.timestamp as number).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  })

  return (
    <Card className="group bg-card/70 backdrop-blur border-border/70 transition-all hover:bg-card hover:shadow-md">
      <CardContent className="p-5 flex items-center gap-5">
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground w-14 tabular-nums shrink-0">
          {time}
        </p>
        <div className="flex items-baseline gap-6 shrink-0">
          <Stat label="E" value={row.energy as number} />
          <Stat label="F" value={row.focus as number} />
        </div>
        {row.note ? (
          <p className="flex-1 text-sm text-muted-foreground italic truncate min-w-0">
            “{row.note}”
          </p>
        ) : (
          <div className="flex-1" />
        )}
        <button
          onClick={() => deleteCheckin(id)}
          className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-muted-foreground hover:text-destructive transition-opacity shrink-0"
          aria-label="Delete check-in"
        >
          <X className="h-4 w-4" />
        </button>
      </CardContent>
    </Card>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      <span className="font-display text-2xl font-light tabular-nums leading-none">
        {value}
      </span>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-20">
      <p className="font-display text-2xl text-muted-foreground italic">
        Nothing logged yet today.
      </p>
      <p className="text-sm text-muted-foreground/70 mt-3">
        Tap the <span className="inline-block px-1.5">+</span> to record how
        you feel.
      </p>
    </div>
  )
}

function average(values: number[]) {
  const clean = values.filter((v) => typeof v === "number" && !isNaN(v))
  if (!clean.length) return 0
  return clean.reduce((a, b) => a + b, 0) / clean.length
}
