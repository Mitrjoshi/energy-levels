import * as React from "react"
import { Plus } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { addCheckin } from "@/lib/store"

export function QuickCheckin() {
  const [open, setOpen] = React.useState(false)
  const [energy, setEnergy] = React.useState(5)
  const [focus, setFocus] = React.useState(5)
  const [note, setNote] = React.useState("")

  // Reset when reopened so each check-in starts fresh
  React.useEffect(() => {
    if (open) {
      setEnergy(5)
      setFocus(5)
      setNote("")
    }
  }, [open])

  const save = () => {
    addCheckin(energy, focus, note)
    setOpen(false)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          size="lg"
          className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-xl shadow-black/10 hover:shadow-2xl transition-shadow z-40 p-0"
          aria-label="New check-in"
        >
          <Plus className="!h-7 !w-7" strokeWidth={1.75} />
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="pb-8 sm:pb-10">
        <SheetHeader className="mb-10 mt-2">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Check-in
          </p>
          <SheetTitle className="font-display text-3xl sm:text-4xl font-normal tracking-tight">
            How are you, right now?
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-10">
          <SliderGroup label="Energy" value={energy} onChange={setEnergy} />
          <SliderGroup label="Focus" value={focus} onChange={setFocus} />

          <div className="space-y-3">
            <Label
              htmlFor="note"
              className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
            >
              Note · optional
            </Label>
            <input
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What's on your mind?"
              className="w-full bg-transparent border-b border-border py-2 text-base placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground transition-colors"
            />
          </div>

          <Button onClick={save} size="lg" className="w-full h-12 text-base">
            Save check-in
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function SliderGroup({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-5">
        <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {label}
        </Label>
        <span className="font-display text-5xl sm:text-6xl font-light tabular-nums leading-none">
          {value}
        </span>
      </div>
      <Slider
        min={1}
        max={10}
        step={1}
        value={[value]}
        onValueChange={(v) => onChange(v[0])}
      />
      <div className="flex justify-between mt-3 text-[10px] uppercase tracking-widest text-muted-foreground/60">
        <span>depleted</span>
        <span>peak</span>
      </div>
    </div>
  )
}
