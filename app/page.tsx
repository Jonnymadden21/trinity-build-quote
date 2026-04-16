import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SERIES } from "@/lib/data/series";
import { MACHINES } from "@/lib/data/machines";

export default function LandingPage() {
  return (
    <>
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
          <div className="mx-auto max-w-7xl px-6 py-20 md:py-28">
            <div className="max-w-3xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--gold-dark)] bg-[var(--gold-glow)] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-[var(--gold-light)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--gold)] animate-pulse" />
                Live Pricing · Instant Quote
              </div>
              <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight text-[var(--text-bright)] md:text-7xl">
                Build Your <span className="text-[var(--gold)]">Trinity</span>
                <br />
                Automation Quote.
              </h1>
              <p className="mt-6 max-w-xl text-lg text-[var(--text-dim)] md:text-xl">
                Configure any Trinity machine — from the Ai-1 part loader to the
                AX5-20 HD pallet system — and get a detailed, itemized quote in
                minutes. Same pricing you&apos;d get from your Trinity rep.
                Zero friction.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  href="/build"
                  className="trinity-btn-primary inline-flex items-center gap-2 text-base"
                >
                  Start Your Quote
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-4 w-4"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                      clipRule="evenodd"
                    />
                  </svg>
                </Link>
                <a
                  href="#series"
                  className="trinity-btn-secondary inline-flex items-center text-base"
                >
                  Browse Machines
                </a>
              </div>
            </div>
          </div>

          {/* Stats strip */}
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-sunken)]/60">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-[var(--border-subtle)] md:grid-cols-4">
              <Stat label="Machine Models" value={String(MACHINES.length)} />
              <Stat label="CNC Brands Supported" value="13" />
              <Stat label="Installations" value="100+" />
              <Stat label="Lead Time" value="8 weeks" />
            </div>
          </div>
        </section>

        {/* Series grid */}
        <section id="series" className="mx-auto max-w-7xl px-6 py-20">
          <div className="mb-10 flex items-end justify-between flex-wrap gap-4">
            <div>
              <div className="text-sm font-semibold uppercase tracking-[0.15em] text-[var(--gold)]">
                The Lineup
              </div>
              <h2 className="mt-2 text-4xl font-bold text-[var(--text-bright)] md:text-5xl">
                6 series. {MACHINES.length} machines. One configurator.
              </h2>
            </div>
            <Link
              href="/build"
              className="text-sm font-semibold text-[var(--gold)] hover:text-[var(--gold-light)]"
            >
              Compare all machines →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERIES.map((s) => (
              <Link
                key={s.id}
                href={`/build/${s.id}`}
                className="trinity-card group relative flex flex-col overflow-hidden p-6"
              >
                <div className="mb-5 flex h-40 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-sunken)]">
                  <div className="text-4xl font-extrabold tracking-tight text-[var(--gold)]">
                    {s.name.replace("Trinity ", "")}
                  </div>
                </div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
                  {s.tagline}
                </div>
                <h3 className="mt-1 text-xl font-bold text-[var(--text-bright)]">
                  {s.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--text-dim)]">
                  {s.description}
                </p>
                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                  <span className="text-xs text-[var(--text-muted)]">
                    {MACHINES.filter((m) => m.series === s.id).length} models
                  </span>
                  <span className="text-sm font-semibold text-[var(--gold)] transition-transform group-hover:translate-x-1">
                    Configure →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Why Trinity */}
        <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-sunken)] py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid gap-10 md:grid-cols-3">
              <Feature
                title="Easy to Install"
                body="5-day deployment, turnkey. Trinity technicians handle uncrating, integration, and operator training. You're running unattended production by Friday."
              />
              <Feature
                title="Easy to Operate"
                body="The screen asks you questions, you answer them. No robot programming. No complex teach pendants. Train an operator in 5 minutes."
              />
              <Feature
                title="Easy ROI"
                body="Pays for itself in ~1 year at typical shop rates. Run unattended night and weekend shifts. Free up operators for higher-value work."
              />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-4xl px-6 py-24 text-center">
          <h2 className="text-4xl font-bold text-[var(--text-bright)] md:text-5xl">
            Ready to see pricing?
          </h2>
          <p className="mt-4 text-lg text-[var(--text-dim)]">
            Build a detailed, itemized quote in under 5 minutes. Download a
            branded PDF, email it to your team, or share a link.
          </p>
          <div className="mt-8">
            <Link
              href="/build"
              className="trinity-btn-primary inline-flex items-center gap-2 text-base"
            >
              Start Building Your Quote →
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[var(--bg-sunken)] px-6 py-6 text-center md:text-left">
      <div className="mono text-3xl font-semibold text-[var(--gold)] md:text-4xl">
        {value}
      </div>
      <div className="mt-1 text-xs uppercase tracking-wider text-[var(--text-muted)]">
        {label}
      </div>
    </div>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--gold-glow)] text-[var(--gold)]">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-5 w-5"
        >
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
            clipRule="evenodd"
          />
        </svg>
      </div>
      <h3 className="text-xl font-bold text-[var(--text-bright)]">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-dim)]">
        {body}
      </p>
    </div>
  );
}
