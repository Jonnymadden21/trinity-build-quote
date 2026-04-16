import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getMachine } from "@/lib/data/machines";
import { getOptionsForMachine } from "@/lib/data/options";
import { formatCurrency } from "@/lib/pricing";
import { hasSupabaseService } from "@/lib/env";
import { createServiceClient } from "@/lib/supabase/server";

interface Props {
  params: Promise<{ token: string }>;
}

export const metadata = {
  title: "Shared Quote — Trinity Automation",
};

interface SavedQuoteRow {
  quote_number: string;
  machine_id: string;
  cnc_machine: string;
  selected_options: { optionId: string; qty: number }[];
  total: number;
  subtotal: number;
  discount_amount: number;
  customer_name?: string;
  customer_company?: string;
  created_at: string;
}

async function fetchQuote(token: string): Promise<SavedQuoteRow | null> {
  if (!hasSupabaseService()) return null;
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("quotes")
    .select("*")
    .eq("share_token", token)
    .maybeSingle();
  return data as SavedQuoteRow | null;
}

export default async function SharedQuotePage({ params }: Props) {
  const { token } = await params;
  const quote = await fetchQuote(token);
  if (!quote) notFound();

  const machine = getMachine(quote.machine_id);
  if (!machine) notFound();

  const options = getOptionsForMachine(machine.id, machine.series);
  const created = new Date(quote.created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <>
      <SiteHeader />

      <main className="flex-1">
        <div className="mx-auto max-w-4xl px-6 py-12">
          <div className="mb-8 trinity-card p-6">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
                  Shared Quote · {quote.quote_number}
                </div>
                <h1 className="mt-1 text-3xl font-bold text-[var(--text-bright)]">
                  {machine.name}
                </h1>
                <div className="mt-1 text-sm text-[var(--text-dim)]">
                  Prepared {created}
                  {quote.customer_name
                    ? ` for ${quote.customer_name}${quote.customer_company ? ` (${quote.customer_company})` : ""}`
                    : ""}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Total
                </div>
                <div className="mono text-3xl font-bold text-[var(--gold)]">
                  {formatCurrency(quote.total)}
                </div>
              </div>
            </div>
          </div>

          <div className="trinity-card overflow-hidden">
            <div className="border-b border-[var(--border)] bg-[var(--bg-sunken)] px-6 py-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Configuration
              </h3>
            </div>
            <table className="w-full">
              <tbody>
                <tr className="border-b border-[var(--border-subtle)]">
                  <td className="px-6 py-3">
                    <div className="font-semibold text-[var(--text-bright)]">
                      {machine.name} — Base System
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      CNC paired: {quote.cnc_machine || "—"}
                    </div>
                  </td>
                  <td className="px-6 py-3 text-right mono text-[var(--text-bright)]">
                    {formatCurrency(machine.basePrice)}
                  </td>
                </tr>
                {quote.selected_options.map((sel) => {
                  const opt = options.find((o) => o.id === sel.optionId);
                  if (!opt || opt.category === "base") return null;
                  const amount =
                    opt.isIncluded || opt.price === 0
                      ? "Included"
                      : opt.price === null
                        ? "Call"
                        : formatCurrency(opt.price * sel.qty);
                  return (
                    <tr
                      key={sel.optionId}
                      className="border-b border-[var(--border-subtle)] last:border-0"
                    >
                      <td className="px-6 py-3">
                        <div className="text-[var(--text-bright)]">
                          {opt.name}
                          {sel.qty > 1 && (
                            <span className="text-[var(--text-muted)]">
                              {" "}
                              × {sel.qty}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-3 text-right mono text-[var(--text-bright)]">
                        {amount}
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-[var(--bg-sunken)] border-t-2 border-[var(--gold)]">
                  <td className="px-6 py-4 font-bold text-[var(--text-bright)]">
                    Total
                  </td>
                  <td className="px-6 py-4 text-right mono text-2xl font-bold text-[var(--gold)]">
                    {formatCurrency(quote.total)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/build/${machine.series}/${machine.id}`}
              className="trinity-btn-primary"
            >
              Duplicate &amp; Customize
            </Link>
            <a
              href="tel:8007626864"
              className="trinity-btn-secondary"
            >
              Call Trinity: (800) 762-6864
            </a>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
