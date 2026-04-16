import { TrinityLogo } from "./TrinityLogo";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-sunken)] py-8">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between">
          <div className="flex items-center gap-3">
            <TrinityLogo className="h-6 w-6" />
            <div className="text-sm text-[var(--text-muted)]">
              Trinity Automation · Built in the USA · Since 2006
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--text-muted)]">
            <a
              href="https://trinityautomation.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--gold)]"
            >
              trinityautomation.com
            </a>
            <a
              href="mailto:sales@trinityautomation.com"
              className="hover:text-[var(--gold)]"
            >
              sales@trinityautomation.com
            </a>
            <a
              href="tel:8007626864"
              className="hover:text-[var(--gold)]"
            >
              (800) 762-6864
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
