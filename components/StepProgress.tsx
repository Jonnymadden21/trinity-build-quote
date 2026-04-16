import { cn } from "@/lib/utils";

interface Props {
  current: 1 | 2 | 3 | 4 | 5;
}

const STEPS = [
  { n: 1, label: "Series" },
  { n: 2, label: "Model" },
  { n: 3, label: "Your CNC" },
  { n: 4, label: "Options" },
  { n: 5, label: "Review" },
] as const;

export function StepProgress({ current }: Props) {
  return (
    <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-sunken)] py-4">
      <div className="mx-auto flex max-w-4xl items-center justify-center gap-2 px-6 overflow-x-auto">
        {STEPS.map((step, idx) => {
          const state =
            step.n < current ? "done" : step.n === current ? "active" : "future";
          return (
            <div key={step.n} className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors",
                    state === "done" &&
                      "bg-[var(--trinity-green)] text-white",
                    state === "active" &&
                      "bg-[var(--gold)] text-[var(--bg-deep)]",
                    state === "future" &&
                      "border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-muted)]",
                  )}
                >
                  {state === "done" ? "✓" : step.n}
                </div>
                <span
                  className={cn(
                    "hidden text-xs font-semibold sm:inline",
                    state === "done" && "text-[var(--trinity-green)]",
                    state === "active" && "text-[var(--gold)]",
                    state === "future" && "text-[var(--text-muted)]",
                  )}
                >
                  {step.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={cn(
                    "h-[2px] w-6 sm:w-10",
                    state === "done"
                      ? "bg-[var(--trinity-green)]"
                      : step.n === current - 1
                        ? "bg-[var(--gold)]"
                        : "bg-[var(--border)]",
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
