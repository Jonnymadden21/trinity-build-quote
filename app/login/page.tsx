import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LoginForm } from "@/components/LoginForm";

export const metadata = {
  title: "Rep Login — Trinity Build a Quote",
};

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-md px-6 py-20">
          <div className="trinity-card p-8">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
              Trinity Rep Portal
            </div>
            <h1 className="mt-2 text-3xl font-bold text-[var(--text-bright)]">
              Sign in to your rep account
            </h1>
            <p className="mt-2 text-sm text-[var(--text-dim)]">
              Rep accounts unlock quote discounts, formal proposal generation,
              and your saved-quote dashboard. Contact your admin if you need an
              account.
            </p>

            <LoginForm />

            <div className="mt-6 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
              Not a Trinity rep? You don&apos;t need an account —{" "}
              <a
                href="/build"
                className="text-[var(--gold)] hover:text-[var(--gold-light)]"
              >
                configure a quote anonymously
              </a>
              .
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
