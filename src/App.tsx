import { QuickCheckin } from "@/components/QuickCheckin";
import { TodayView } from "@/components/TodayView";
import { Heatmap } from "@/components/Heatmap";

export default function App() {
  return (
    <div className="min-h-dvh bg-background text-foreground font-sans">
      {/* Subtle paper-grain background flourish */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 opacity-[0.04]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 25% 20%, hsl(var(--foreground)) 0px, transparent 1px), radial-gradient(circle at 75% 80%, hsl(var(--foreground)) 0px, transparent 1px)",
          backgroundSize: "3px 3px, 5px 5px",
        }}
      />
      <main className="max-w-2xl mx-auto px-6 sm:px-8 py-12 sm:py-16 pb-40 space-y-14">
        <TodayView />
        <Heatmap />
      </main>
      <QuickCheckin />
    </div>
  );
}
