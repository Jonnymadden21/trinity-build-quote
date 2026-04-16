import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StepProgress } from "@/components/StepProgress";
import { SERIES } from "@/lib/data/series";
import { MACHINES } from "@/lib/data/machines";
import { formatCurrency } from "@/lib/pricing";

export const metadata = {
  title: "Choose a Series — Trinity Build a Quote",
};

export default function SeriesSelectPage() {
  return (
    <>
      <SiteHeader />
      <StepProgress current={1} />

      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <div className="mb-10">
            <div className="text-sm font-semibold uppercase tracking-[0.15em] text-[var(--gold)]">
              Step 1 of 5
            </div>
            <h1 className="mt-2 text-4xl font-bold text-[var(--text-bright)] md:text-5xl">
              Which Trinity series fits your shop?
            </h1>
            <p className="mt-3 max-w-2xl text-[var(--text-dim)]">
              Pick a series to see the specific models inside it. You can always
              go back and change your mind.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {SERIES.map((s) => {
              const models = MACHINES.filter((m) => m.series === s.id);
              const startingPrice = Math.min(...models.map((m) => m.basePrice));
              return (
                <Link
                  key={s.id}
                  href={`/build/${s.id}`}
                  className="trinity-card group relative flex flex-col p-6"
                >
                  <div className="mb-5 flex h-48 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-sunken)]">
                    <div className="text-5xl font-extrabold tracking-tighter text-[var(--gold)]">
                      {s.name.replace("Trinity ", "")}
                    </div>
                  </div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
                    {s.tagline}
                  </div>
                  <h2 className="mt-1 text-2xl font-bold text-[var(--text-bright)]">
                    {s.name}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-dim)]">
                    {s.description}
                  </p>
                  <div className="mt-5 flex items-end justify-between border-t border-[var(--border-subtle)] pt-4">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Starting at
                      </div>
                      <div className="mono text-xl font-semibold text-[var(--text-bright)]">
                        {formatCurrency(startingPrice)}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">
                        {models.length} model{models.length === 1 ? "" : "s"}
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-[var(--gold)] transition-transform group-hover:translate-x-1">
                      Select →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
