import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StepProgress } from "@/components/StepProgress";
import { getSeries } from "@/lib/data/series";
import { getMachinesBySeries } from "@/lib/data/machines";
import { formatCurrency } from "@/lib/pricing";

interface Props {
  params: Promise<{ series: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { series } = await params;
  const s = getSeries(series);
  return {
    title: s ? `${s.name} Models — Trinity Build a Quote` : "Trinity Build a Quote",
  };
}

export default async function ModelSelectPage({ params }: Props) {
  const { series } = await params;
  const s = getSeries(series);
  if (!s) notFound();

  const machines = getMachinesBySeries(series);

  return (
    <>
      <SiteHeader />
      <StepProgress current={2} />

      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <div className="mb-6">
            <Link
              href="/build"
              className="inline-flex items-center gap-1 text-sm text-[var(--text-muted)] hover:text-[var(--gold)]"
            >
              ← Back to series
            </Link>
          </div>

          <div className="mb-10">
            <div className="text-sm font-semibold uppercase tracking-[0.15em] text-[var(--gold)]">
              Step 2 of 5 · {s.tagline}
            </div>
            <h1 className="mt-2 text-4xl font-bold text-[var(--text-bright)] md:text-5xl">
              Choose your {s.name.replace("Trinity ", "")} model
            </h1>
            <p className="mt-3 max-w-2xl text-[var(--text-dim)]">
              {s.description}
            </p>
          </div>

          {/* Comparison table for desktop */}
          <div className="hidden lg:block overflow-hidden trinity-card">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bg-sunken)]">
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Model
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {s.id === "ai" ? "Max Part Size" : "Pallets"}
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Max Diameter
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Max Weight
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Footprint
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Starting At
                  </th>
                  <th className="px-6 py-4 text-right"></th>
                </tr>
              </thead>
              <tbody>
                {machines.map((m) => (
                  <tr
                    key={m.id}
                    className="border-b border-[var(--border-subtle)] transition-colors hover:bg-[var(--bg-sunken)]/50 last:border-0"
                  >
                    <td className="px-6 py-5">
                      <div className="font-bold text-[var(--text-bright)]">
                        {m.name}
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {m.sub}
                      </div>
                    </td>
                    <td className="px-6 py-5 mono text-sm text-[var(--text)]">
                      {m.palletCount ?? `${m.maxPartDiameter} × ${m.maxPartHeight}`}
                    </td>
                    <td className="px-6 py-5 mono text-sm text-[var(--text)]">
                      {m.maxPartDiameter}
                    </td>
                    <td className="px-6 py-5 mono text-sm text-[var(--text)]">
                      {m.maxWeight}
                    </td>
                    <td className="px-6 py-5 mono text-xs text-[var(--text-dim)]">
                      {m.footprint.width} × {m.footprint.depth}
                    </td>
                    <td className="px-6 py-5 text-right mono text-lg font-semibold text-[var(--gold)]">
                      {formatCurrency(m.basePrice)}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <Link
                        href={`/build/${s.id}/${m.id}`}
                        className="trinity-btn-primary inline-flex text-sm whitespace-nowrap"
                      >
                        Configure →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Card stack for mobile */}
          <div className="lg:hidden grid gap-4">
            {machines.map((m) => (
              <Link
                key={m.id}
                href={`/build/${s.id}/${m.id}`}
                className="trinity-card block p-5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-lg font-bold text-[var(--text-bright)]">
                      {m.name}
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {m.sub}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase text-[var(--text-muted)]">
                      Starting at
                    </div>
                    <div className="mono text-lg font-semibold text-[var(--gold)]">
                      {formatCurrency(m.basePrice)}
                    </div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <Spec label="Max Dia" value={m.maxPartDiameter} />
                  <Spec label="Max Height" value={m.maxPartHeight} />
                  <Spec label="Max Weight" value={m.maxWeight} />
                </div>
                <div className="mt-4 text-right text-sm font-semibold text-[var(--gold)]">
                  Configure →
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-sunken)] px-2 py-2">
      <div className="text-[9px] uppercase tracking-wider text-[var(--text-muted)]">
        {label}
      </div>
      <div className="mono text-xs font-semibold text-[var(--text-bright)]">
        {value}
      </div>
    </div>
  );
}
