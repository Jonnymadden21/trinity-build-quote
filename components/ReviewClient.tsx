"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type {
  Machine,
  MachineOption,
  SelectedOption,
  Series,
} from "@/lib/types";
import { calculateTotals, formatCurrency, formatPrice } from "@/lib/pricing";
import { cn } from "@/lib/utils";

interface Props {
  series: Series;
  machine: Machine;
  options: MachineOption[];
  selections: SelectedOption[];
  cncMachine: string;
}

type ActionState = "idle" | "loading" | "success" | "error";

export function ReviewClient({
  series,
  machine,
  options,
  selections,
  cncMachine,
}: Props) {
  const [customerName, setCustomerName] = useState("");
  const [customerCompany, setCustomerCompany] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [downloadState, setDownloadState] = useState<ActionState>("idle");
  const [emailState, setEmailState] = useState<ActionState>("idle");
  const [saveState, setSaveState] = useState<ActionState>("idle");
  const [shareUrl, setShareUrl] = useState<string>("");

  const totals = useMemo(
    () =>
      calculateTotals({
        machineId: machine.id,
        cncMachine,
        selectedOptions: selections,
      }),
    [machine.id, cncMachine, selections],
  );

  // Build grouped line items
  const grouped = useMemo(() => {
    const result: Record<string, { opt: MachineOption; qty: number }[]> = {};
    for (const sel of selections) {
      const opt = options.find((o) => o.id === sel.optionId);
      if (!opt) continue;
      if (!result[opt.category]) result[opt.category] = [];
      result[opt.category].push({ opt, qty: sel.qty });
    }
    return result;
  }, [selections, options]);

  const hasCustomerInfo = customerName && customerEmail;

  async function handleDownloadPDF() {
    if (!customerName || !customerEmail) {
      alert("Please enter at least your name and email before downloading.");
      return;
    }
    setDownloadState("loading");
    try {
      const res = await fetch("/api/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          machineId: machine.id,
          cncMachine,
          selectedOptions: selections,
          customer: {
            name: customerName,
            email: customerEmail,
            company: customerCompany,
            phone: customerPhone,
          },
        }),
      });
      if (!res.ok) throw new Error("PDF generation failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Trinity-Quote-${machine.shortName}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      setDownloadState("success");
    } catch (err) {
      console.error(err);
      setDownloadState("error");
    }
  }

  async function handleEmail() {
    if (!customerName || !customerEmail) {
      alert("Please enter your name and email to receive the quote.");
      return;
    }
    setEmailState("loading");
    try {
      const res = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          machineId: machine.id,
          cncMachine,
          selectedOptions: selections,
          customer: {
            name: customerName,
            email: customerEmail,
            company: customerCompany,
            phone: customerPhone,
          },
        }),
      });
      if (!res.ok) throw new Error("Email failed");
      setEmailState("success");
    } catch (err) {
      console.error(err);
      setEmailState("error");
    }
  }

  async function handleSave() {
    setSaveState("loading");
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          machineId: machine.id,
          cncMachine,
          selectedOptions: selections,
          customer: hasCustomerInfo
            ? {
                name: customerName,
                email: customerEmail,
                company: customerCompany,
                phone: customerPhone,
              }
            : undefined,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      const data = await res.json();
      const url = `${window.location.origin}/quote/${data.shareToken}`;
      setShareUrl(url);
      await navigator.clipboard.writeText(url).catch(() => {});
      setSaveState("success");
    } catch (err) {
      console.error(err);
      setSaveState("error");
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      {/* Back link */}
      <div className="mb-6">
        <Link
          href={`/build/${series.id}/${machine.id}`}
          className="inline-flex items-center gap-1 text-sm text-[var(--text-muted)] hover:text-[var(--gold)]"
        >
          ← Back to configure
        </Link>
      </div>

      <div className="mb-8">
        <div className="text-sm font-semibold uppercase tracking-[0.15em] text-[var(--gold)]">
          Step 5 of 5
        </div>
        <h1 className="mt-2 text-4xl font-bold text-[var(--text-bright)] md:text-5xl">
          Review Your Quote
        </h1>
        <p className="mt-3 text-[var(--text-dim)]">
          Review everything below, fill in your contact info, and get your
          quote via PDF, email, or shareable link.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Left: Quote breakdown */}
        <div className="space-y-6">
          {/* Machine summary */}
          <div className="trinity-card p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sunken)] text-[var(--gold)] text-xs font-bold">
                {machine.shortName}
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-[var(--text-bright)]">
                  {machine.name}
                </h2>
                <p className="text-sm text-[var(--text-dim)]">{machine.sub}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
                  <span>
                    CNC:{" "}
                    <strong className="text-[var(--text-bright)]">
                      {cncMachine || "Not specified"}
                    </strong>
                  </span>
                  {machine.palletCount && (
                    <span>
                      <strong className="text-[var(--text-bright)] mono">{machine.palletCount}</strong> pallets
                    </span>
                  )}
                  <span>
                    Max{" "}
                    <strong className="text-[var(--text-bright)] mono">
                      {machine.maxPartDiameter} × {machine.maxWeight}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Line items */}
          <div className="trinity-card overflow-hidden">
            <div className="border-b border-[var(--border)] bg-[var(--bg-sunken)] px-6 py-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Configuration Details
              </h3>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border-subtle)]">
                  <th className="px-6 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Item
                  </th>
                  <th className="px-6 py-3 text-right text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Qty
                  </th>
                  <th className="px-6 py-3 text-right text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Unit Price
                  </th>
                  <th className="px-6 py-3 text-right text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[var(--border-subtle)]">
                  <td className="px-6 py-3">
                    <div className="font-semibold text-[var(--text-bright)]">
                      {machine.name} — Base System
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      Robot, gripper, storage, HMI, enclosure, drying station,
                      load station, vacuum, shipment prep
                    </div>
                  </td>
                  <td className="px-6 py-3 text-right mono text-[var(--text)]">1</td>
                  <td className="px-6 py-3 text-right mono text-[var(--text)]">
                    {formatCurrency(machine.basePrice)}
                  </td>
                  <td className="px-6 py-3 text-right mono text-[var(--text-bright)]">
                    {formatCurrency(machine.basePrice)}
                  </td>
                </tr>

                {Object.entries(grouped)
                  .filter(([cat]) => cat !== "base")
                  .map(([cat, items]) =>
                    items.map(({ opt, qty }) => (
                      <tr
                        key={opt.id}
                        className="border-b border-[var(--border-subtle)] last:border-0"
                      >
                        <td className="px-6 py-3">
                          <div className="font-medium text-[var(--text-bright)]">
                            {opt.name}
                            {opt.priceIsPlaceholder && (
                              <span className="ml-2 trinity-chip text-[9px]" style={{color:"var(--gold-light)",background:"var(--gold-glow)",border:"1px solid var(--gold-dark)"}}>Est.</span>
                            )}
                            {opt.isRecurring && (
                              <span className="ml-2 trinity-chip trinity-chip-blue text-[9px]">Annual</span>
                            )}
                          </div>
                          {opt.partNumber && (
                            <div className="text-[10px] font-mono text-[var(--text-muted)]">
                              {opt.partNumber} · {cat.replace("-", " ")}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-3 text-right mono text-[var(--text)]">
                          {qty}
                        </td>
                        <td
                          className={cn(
                            "px-6 py-3 text-right mono",
                            opt.isIncluded || opt.price === 0
                              ? "text-[var(--trinity-green)]"
                              : opt.price === null
                                ? "text-[var(--text-muted)] italic text-xs"
                                : "text-[var(--text)]",
                          )}
                        >
                          {opt.isIncluded || opt.price === 0
                            ? "Included"
                            : formatPrice(opt.price)}
                        </td>
                        <td
                          className={cn(
                            "px-6 py-3 text-right mono font-semibold",
                            opt.isIncluded || opt.price === 0
                              ? "text-[var(--trinity-green)]"
                              : opt.price === null
                                ? "text-[var(--text-muted)] italic text-xs"
                                : "text-[var(--text-bright)]",
                          )}
                        >
                          {opt.isIncluded || opt.price === 0
                            ? "Included"
                            : opt.price === null
                              ? "TBD"
                              : formatCurrency(opt.price * qty)}
                        </td>
                      </tr>
                    )),
                  )}

                <tr className="bg-[var(--bg-sunken)] border-t-2 border-[var(--gold)]">
                  <td colSpan={3} className="px-6 py-4 text-right font-bold text-[var(--text-bright)]">
                    Total
                  </td>
                  <td className="px-6 py-4 text-right mono text-2xl font-bold text-[var(--gold)]">
                    {formatCurrency(totals.total)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-4 text-xs text-[var(--text-muted)]">
            <strong className="text-[var(--text-dim)]">Not included:</strong>{" "}
            Tax, freight, rigging — these are quoted separately based on your
            location and shipping preferences. Trinity lead time is 8 weeks from
            PO, down payment, and signed contract.
            {totals.hasPlaceholderPricing && (
              <div className="mt-2 text-[var(--gold-light)]">
                <strong>Note:</strong> Items marked <em>Est.</em> use estimated
                prices — your Trinity rep will confirm final pricing.
              </div>
            )}
          </div>
        </div>

        {/* Right: Contact form + actions */}
        <aside className="lg:sticky lg:top-28 lg:self-start space-y-4">
          <div className="trinity-card p-6">
            <h3 className="text-lg font-bold text-[var(--gold)]">Your Info</h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              We&apos;ll personalize your quote and notify your Trinity rep.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Name *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="trinity-input"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Company
                </label>
                <input
                  type="text"
                  value={customerCompany}
                  onChange={(e) => setCustomerCompany(e.target.value)}
                  className="trinity-input"
                  placeholder="Your company"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Email *
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="trinity-input"
                  placeholder="you@company.com"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Phone
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="trinity-input"
                  placeholder="(555) 555-5555"
                />
              </div>
            </div>

            <div className="mt-6 space-y-2">
              <button
                onClick={handleDownloadPDF}
                disabled={downloadState === "loading"}
                className="trinity-btn-primary w-full inline-flex items-center justify-center gap-2"
              >
                {downloadState === "loading" ? "Generating..." : "⬇ Download PDF"}
              </button>
              <button
                onClick={handleEmail}
                disabled={emailState === "loading"}
                className="trinity-btn-secondary w-full inline-flex items-center justify-center gap-2"
              >
                {emailState === "loading"
                  ? "Sending..."
                  : emailState === "success"
                    ? "✓ Sent!"
                    : "✉ Email Quote"}
              </button>
              <button
                onClick={handleSave}
                disabled={saveState === "loading"}
                className="trinity-btn-secondary w-full inline-flex items-center justify-center gap-2"
              >
                {saveState === "loading"
                  ? "Saving..."
                  : saveState === "success"
                    ? "✓ Copied to clipboard"
                    : "🔗 Save & Share"}
              </button>
            </div>

            {shareUrl && (
              <div className="mt-3 rounded border border-[var(--trinity-green)] bg-[rgba(76,175,80,0.08)] p-2 text-xs text-[var(--trinity-green)] break-all">
                {shareUrl}
              </div>
            )}

            {downloadState === "error" && (
              <div className="mt-3 rounded border border-[var(--trinity-red)] bg-[rgba(239,83,80,0.08)] p-2 text-xs text-[var(--trinity-red)]">
                PDF generation failed. Try again or contact Trinity directly.
              </div>
            )}
          </div>

          <div className="trinity-card p-5">
            <h4 className="text-sm font-bold text-[var(--text-bright)]">
              Talk to a Trinity specialist
            </h4>
            <p className="mt-1 text-xs text-[var(--text-dim)]">
              Questions about your quote or want to customize further?
            </p>
            <div className="mt-3 space-y-1 text-sm">
              <a
                href="tel:8007626864"
                className="block font-semibold text-[var(--gold)] hover:text-[var(--gold-light)]"
              >
                (800) 762-6864
              </a>
              <a
                href="mailto:sales@trinityautomation.com"
                className="block text-xs text-[var(--text-dim)] hover:text-[var(--gold)]"
              >
                sales@trinityautomation.com
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
