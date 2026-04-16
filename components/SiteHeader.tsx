import Link from "next/link";
import { TrinityLogo } from "./TrinityLogo";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b-2 border-[var(--gold)] bg-[var(--bg-sunken)]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-3 transition-opacity hover:opacity-80"
        >
          <TrinityLogo className="h-8 w-8" />
          <div>
            <div className="font-bold tracking-wide text-[var(--text-bright)]">
              TRINITY
            </div>
            <div className="-mt-1 text-[10px] uppercase tracking-[0.2em] text-[var(--gold)]">
              Build a Quote
            </div>
          </div>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/build"
            className="text-sm text-[var(--text-dim)] hover:text-[var(--gold)]"
          >
            Start a Quote
          </Link>
          <a
            href="tel:8007626864"
            className="text-sm text-[var(--text-dim)] hover:text-[var(--gold)]"
          >
            (800) 762-6864
          </a>
          <Link
            href="/login"
            className="text-sm text-[var(--text-dim)] hover:text-[var(--gold)]"
          >
            Rep Login
          </Link>
        </nav>
      </div>
    </header>
  );
}
