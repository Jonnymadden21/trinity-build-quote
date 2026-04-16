import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-xl px-6 py-24 text-center">
          <div className="mono text-6xl font-bold text-[var(--gold)]">404</div>
          <h1 className="mt-4 text-2xl font-bold text-[var(--text-bright)]">
            Page not found
          </h1>
          <p className="mt-2 text-sm text-[var(--text-dim)]">
            The page you&apos;re looking for doesn&apos;t exist or has moved.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className="trinity-btn-primary">
              Back to Home
            </Link>
            <Link href="/build" className="trinity-btn-secondary">
              Start a Quote
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
