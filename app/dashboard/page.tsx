import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { createClient } from "@/lib/supabase/server";
import { hasSupabase } from "@/lib/env";
import { formatCurrency } from "@/lib/pricing";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Rep Dashboard — Trinity" };

interface QuoteRow {
  id: string;
  quote_number: string;
  machine_id: string;
  cnc_machine: string;
  total: number;
  customer_name: string | null;
  customer_company: string | null;
  share_token: string;
  status: string;
  created_at: string;
}

export default async function DashboardPage() {
  if (!hasSupabase()) {
    return (
      <>
        <SiteHeader />
        <main className="flex-1">
          <div className="mx-auto max-w-2xl px-6 py-16 text-center">
            <h1 className="text-2xl font-bold text-[var(--text-bright)]">
              Auth not configured
            </h1>
            <p className="mt-2 text-sm text-[var(--text-dim)]">
              Supabase isn&apos;t configured yet. Set{" "}
              <code className="text-[var(--gold)]">
                NEXT_PUBLIC_SUPABASE_URL
              </code>{" "}
              and{" "}
              <code className="text-[var(--gold)]">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>{" "}
              to enable the rep dashboard.
            </p>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: quotes } = await supabase
    .from("quotes")
    .select(
      "id, quote_number, machine_id, cnc_machine, total, customer_name, customer_company, share_token, status, created_at",
    )
    .eq("rep_id", user.id)
    .order("created_at", { ascending: false });

  const rows = (quotes as QuoteRow[] | null) ?? [];

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-6 py-10">
          <div className="mb-8 flex items-start justify-between flex-wrap gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
                Rep Dashboard
              </div>
              <h1 className="mt-2 text-3xl font-bold text-[var(--text-bright)]">
                Your Quotes
              </h1>
              <p className="mt-1 text-sm text-[var(--text-dim)]">
                Signed in as {user.email}
              </p>
            </div>
            <Link href="/build" className="trinity-btn-primary">
              + New Quote
            </Link>
          </div>

          {rows.length === 0 ? (
            <div className="trinity-card p-10 text-center">
              <div className="text-lg font-semibold text-[var(--text-bright)]">
                No quotes yet
              </div>
              <p className="mt-1 text-sm text-[var(--text-dim)]">
                Start building a quote — it&apos;ll land here automatically.
              </p>
              <Link
                href="/build"
                className="trinity-btn-primary mt-6 inline-flex"
              >
                Build Your First Quote →
              </Link>
            </div>
          ) : (
            <div className="trinity-card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--bg-sunken)]">
                    <Th>Quote #</Th>
                    <Th>Machine</Th>
                    <Th>Customer</Th>
                    <Th>Total</Th>
                    <Th>Status</Th>
                    <Th>Date</Th>
                    <Th>&nbsp;</Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((q) => (
                    <tr
                      key={q.id}
                      className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-sunken)]/40"
                    >
                      <Td>
                        <span className="mono text-xs text-[var(--gold)]">
                          {q.quote_number}
                        </span>
                      </Td>
                      <Td>{q.machine_id.toUpperCase()}</Td>
                      <Td>
                        {q.customer_company ||
                          q.customer_name ||
                          "Anonymous"}
                      </Td>
                      <Td>
                        <span className="mono font-semibold text-[var(--text-bright)]">
                          {formatCurrency(q.total)}
                        </span>
                      </Td>
                      <Td>
                        <span className="trinity-chip trinity-chip-blue">
                          {q.status}
                        </span>
                      </Td>
                      <Td>
                        <span className="text-xs text-[var(--text-muted)]">
                          {formatDate(q.created_at)}
                        </span>
                      </Td>
                      <Td>
                        <Link
                          href={`/quote/${q.share_token}`}
                          className="text-xs font-semibold text-[var(--gold)] hover:text-[var(--gold-light)]"
                        >
                          View →
                        </Link>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
      {children}
    </th>
  );
}

function Td({ children }: { children: React.ReactNode }) {
  return (
    <td className="px-4 py-3 text-sm text-[var(--text)]">{children}</td>
  );
}
