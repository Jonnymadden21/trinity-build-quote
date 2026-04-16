"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type {
  CompatibleCNC,
  Machine,
  MachineOption,
  SelectedOption,
  Series,
} from "@/lib/types";
import {
  calculateTotals,
  defaultSelections,
  formatCurrency,
  formatPrice,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";

interface Props {
  series: Series;
  machine: Machine;
  options: MachineOption[];
  compatibleCNCs: CompatibleCNC[];
  manufacturers: string[];
}

const CATEGORY_META: Record<
  string,
  { label: string; color: string; description: string }
> = {
  base: {
    label: "Base System",
    color: "var(--gold)",
    description: "Included with every system — non-editable.",
  },
  integration: {
    label: "Integration Package",
    color: "var(--trinity-blue)",
    description:
      "CNC integration hardware — included, auto-selected by your CNC.",
  },
  "add-on": {
    label: "Add-Ons",
    color: "var(--trinity-green)",
    description: "Optional hardware add-ons.",
  },
  "work-holding": {
    label: "Work Holding",
    color: "var(--trinity-purple)",
    description: "Custom work holding packages for your parts.",
  },
  installation: {
    label: "Installation",
    color: "var(--trinity-orange)",
    description: "On-site installation and operator training.",
  },
  software: {
    label: "Software Subscriptions",
    color: "var(--trinity-blue)",
    description: "Annual recurring software subscriptions.",
  },
  services: {
    label: "Services & Support",
    color: "var(--trinity-red)",
    description: "Application engineering, warranty, and PM services.",
  },
};

const CATEGORY_ORDER = [
  "base",
  "integration",
  "add-on",
  "work-holding",
  "installation",
  "software",
  "services",
];

export function Configurator({
  series,
  machine,
  options,
  compatibleCNCs,
  manufacturers,
}: Props) {
  const [selectedCNC, setSelectedCNC] = useState<string>("");
  const [selectedMfr, setSelectedMfr] = useState<string>(manufacturers[0] ?? "");
  const [selections, setSelections] = useState<SelectedOption[]>(
    defaultSelections(machine),
  );

  const totals = useMemo(
    () =>
      calculateTotals({
        machineId: machine.id,
        cncMachine: selectedCNC,
        selectedOptions: selections,
      }),
    [machine.id, selectedCNC, selections],
  );

  const optionsByCategory = useMemo(() => {
    const groups: Record<string, MachineOption[]> = {};
    for (const opt of options) {
      if (!groups[opt.category]) groups[opt.category] = [];
      groups[opt.category].push(opt);
    }
    return groups;
  }, [options]);

  function toggleOption(optionId: string) {
    const opt = options.find((o) => o.id === optionId);
    if (!opt || opt.isRequired) return;
    setSelections((prev) => {
      const existing = prev.find((s) => s.optionId === optionId);
      if (existing) {
        return prev.filter((s) => s.optionId !== optionId);
      }
      return [...prev, { optionId, qty: opt.minQty > 0 ? opt.minQty : 1 }];
    });
  }

  function setQty(optionId: string, qty: number) {
    const opt = options.find((o) => o.id === optionId);
    if (!opt) return;
    const clamped = Math.max(opt.minQty, Math.min(opt.maxQty, qty));
    setSelections((prev) => {
      const existing = prev.find((s) => s.optionId === optionId);
      if (!existing) {
        if (clamped > 0) return [...prev, { optionId, qty: clamped }];
        return prev;
      }
      if (clamped === 0 && !opt.isRequired) {
        return prev.filter((s) => s.optionId !== optionId);
      }
      return prev.map((s) =>
        s.optionId === optionId ? { ...s, qty: clamped } : s,
      );
    });
  }

  const isSelected = (id: string) => selections.some((s) => s.optionId === id);
  const qtyOf = (id: string) =>
    selections.find((s) => s.optionId === id)?.qty ?? 0;

  const filteredCNCs = compatibleCNCs.filter((c) => c.manufacturer === selectedMfr);

  // Build summary line items for sidebar
  const lineItems = useMemo(() => {
    const items: { label: string; amount: number | null; note?: string }[] = [];
    items.push({
      label: `${machine.shortName} Base System`,
      amount: machine.basePrice,
    });

    for (const sel of selections) {
      const opt = options.find((o) => o.id === sel.optionId);
      if (!opt || opt.isIncluded) continue;
      if (opt.isRecurring) continue; // show separately
      const qtyLabel = sel.qty > 1 ? ` × ${sel.qty}` : "";
      if (opt.price === null) {
        items.push({
          label: opt.name + qtyLabel,
          amount: null,
          note: "Call for pricing",
        });
      } else {
        items.push({
          label: opt.name + qtyLabel,
          amount: opt.price * sel.qty,
        });
      }
    }

    return items;
  }, [machine, options, selections]);

  const recurringItems = useMemo(() => {
    return selections
      .map((sel) => {
        const opt = options.find((o) => o.id === sel.optionId);
        if (!opt || !opt.isRecurring || opt.price === null) return null;
        return { label: opt.name, amount: opt.price * sel.qty };
      })
      .filter((x): x is { label: string; amount: number } => x !== null);
  }, [options, selections]);

  const canProceed = selectedCNC !== "";

  async function handleContinue() {
    if (!canProceed) return;
    // Encode config into URL and navigate to review
    const query = new URLSearchParams({
      cnc: selectedCNC,
      opts: selections
        .map((s) => `${s.optionId}:${s.qty}`)
        .join(","),
    });
    window.location.href = `/build/${series.id}/${machine.id}/review?${query.toString()}`;
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* Back link */}
      <div className="mb-6">
        <Link
          href={`/build/${series.id}`}
          className="inline-flex items-center gap-1 text-sm text-[var(--text-muted)] hover:text-[var(--gold)]"
        >
          ← Back to {series.name}
        </Link>
      </div>

      {/* Machine header */}
      <div className="mb-8 flex items-start gap-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-elevated)] p-6">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-sunken)] text-[var(--gold)] text-xs font-bold">
          {machine.shortName}
        </div>
        <div className="flex-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
            {series.tagline}
          </div>
          <h1 className="mt-1 text-2xl font-bold text-[var(--text-bright)] md:text-3xl">
            {machine.name}
          </h1>
          <p className="mt-2 text-sm text-[var(--text-dim)]">
            {machine.description}
          </p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[var(--text-muted)]">
            {machine.palletCount && (
              <span>
                <strong className="text-[var(--text-bright)] mono">{machine.palletCount}</strong> pallets
              </span>
            )}
            <span>
              Max dia{" "}
              <strong className="text-[var(--text-bright)] mono">
                {machine.maxPartDiameter}
              </strong>
            </span>
            <span>
              Max weight{" "}
              <strong className="text-[var(--text-bright)] mono">
                {machine.maxWeight}
              </strong>
            </span>
            <span>
              Footprint{" "}
              <strong className="text-[var(--text-bright)] mono">
                {machine.footprint.width} × {machine.footprint.depth}
              </strong>
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* LEFT: Configuration */}
        <div className="space-y-6">
          {/* CNC selector */}
          <section className="trinity-card p-6">
            <div className="mb-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
                Step 3
              </div>
              <h2 className="text-xl font-bold text-[var(--text-bright)]">
                Your CNC Machine
              </h2>
              <p className="mt-1 text-sm text-[var(--text-dim)]">
                Select the CNC machine you&apos;re pairing with the {machine.shortName}.
                This determines which integration hardware is included.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Manufacturer
                </label>
                <select
                  value={selectedMfr}
                  onChange={(e) => {
                    setSelectedMfr(e.target.value);
                    setSelectedCNC("");
                  }}
                  className="trinity-input"
                >
                  {manufacturers.map((mfr) => (
                    <option key={mfr} value={mfr}>
                      {mfr}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Model
                </label>
                <select
                  value={selectedCNC}
                  onChange={(e) => setSelectedCNC(e.target.value)}
                  className="trinity-input"
                >
                  <option value="">Select a model...</option>
                  {filteredCNCs.map((c) => (
                    <option key={c.model} value={`${c.manufacturer} ${c.model}`}>
                      {c.model}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {selectedCNC && (
              <div className="mt-3 rounded border border-[var(--trinity-green)] bg-[rgba(76,175,80,0.08)] px-3 py-2 text-xs text-[var(--trinity-green)]">
                ✓ Compatible — integration package auto-included below.
              </div>
            )}
          </section>

          {/* Options accordions */}
          <section>
            <div className="mb-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
                Step 4
              </div>
              <h2 className="text-xl font-bold text-[var(--text-bright)]">
                Configure your options
              </h2>
            </div>
            <div className="space-y-4">
              {CATEGORY_ORDER.filter((cat) => optionsByCategory[cat]?.length).map(
                (cat) => (
                  <CategorySection
                    key={cat}
                    category={cat}
                    options={optionsByCategory[cat]}
                    isSelected={isSelected}
                    qtyOf={qtyOf}
                    onToggle={toggleOption}
                    onSetQty={setQty}
                  />
                ),
              )}
            </div>
          </section>
        </div>

        {/* RIGHT: Sticky price sidebar */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="trinity-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[var(--gold)]">
                Your Quote
              </h3>
              {totals.hasPlaceholderPricing && (
                <span className="trinity-chip trinity-chip-gold text-[9px]">
                  Est.
                </span>
              )}
            </div>

            <div className="space-y-1.5 text-sm">
              {lineItems.map((item, i) => (
                <div
                  key={i}
                  className="flex items-start justify-between gap-2"
                >
                  <span className="flex-1 text-[var(--text-dim)]">
                    {item.label}
                  </span>
                  <span
                    className={cn(
                      "mono text-right",
                      item.amount === null
                        ? "text-[var(--text-muted)] italic text-xs"
                        : "text-[var(--text-bright)]",
                    )}
                  >
                    {item.amount === null
                      ? item.note
                      : formatCurrency(item.amount)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t-2 border-[var(--gold)] pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                  Total
                </span>
                <span className="mono text-3xl font-bold text-[var(--gold)]">
                  {formatCurrency(totals.total)}
                </span>
              </div>
              <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                + tax, freight &amp; rigging TBD
              </p>
            </div>

            {recurringItems.length > 0 && (
              <div className="mt-4 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-sunken)] p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Annual Recurring (Year 2+)
                </div>
                {recurringItems.map((item, i) => (
                  <div
                    key={i}
                    className="mt-1 flex justify-between text-xs text-[var(--text-dim)]"
                  >
                    <span>{item.label}</span>
                    <span className="mono">
                      {formatCurrency(item.amount)}/yr
                    </span>
                  </div>
                ))}
              </div>
            )}

            {totals.hasPlaceholderPricing && (
              <div className="mt-4 rounded-[var(--radius-sm)] border border-[var(--gold-dark)] bg-[var(--gold-glow)] p-3 text-xs text-[var(--gold-light)]">
                <strong>Note:</strong> Some prices are estimates — your Trinity
                rep will confirm exact pricing on your formal quote.
              </div>
            )}

            <button
              onClick={handleContinue}
              disabled={!canProceed}
              className="trinity-btn-primary mt-5 w-full text-base"
            >
              Review Quote →
            </button>

            {!canProceed && (
              <p className="mt-2 text-center text-[10px] text-[var(--text-muted)]">
                Select your CNC machine to continue
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

// ---------- Category Section ----------

function CategorySection({
  category,
  options,
  isSelected,
  qtyOf,
  onToggle,
  onSetQty,
}: {
  category: string;
  options: MachineOption[];
  isSelected: (id: string) => boolean;
  qtyOf: (id: string) => number;
  onToggle: (id: string) => void;
  onSetQty: (id: string, qty: number) => void;
}) {
  const meta = CATEGORY_META[category];
  const allIncluded = options.every((o) => o.isIncluded);
  const [open, setOpen] = useState(!allIncluded);

  return (
    <div className="trinity-card overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between p-5 text-left transition-colors hover:bg-[var(--bg-sunken)]/30"
      >
        <div className="flex items-center gap-3">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: meta.color }}
          />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-[var(--text-bright)]">
                {meta.label}
              </h3>
              {allIncluded && (
                <span className="trinity-chip trinity-chip-blue">Included</span>
              )}
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              {meta.description}
            </p>
          </div>
        </div>
        <span className="text-[var(--text-muted)]">{open ? "▾" : "▸"}</span>
      </button>

      {open && (
        <div className="border-t border-[var(--border-subtle)]">
          {options.map((opt) => (
            <OptionRow
              key={opt.id}
              option={opt}
              selected={isSelected(opt.id)}
              qty={qtyOf(opt.id)}
              onToggle={() => onToggle(opt.id)}
              onSetQty={(q) => onSetQty(opt.id, q)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Option Row ----------

function OptionRow({
  option,
  selected,
  qty,
  onToggle,
  onSetQty,
}: {
  option: MachineOption;
  selected: boolean;
  qty: number;
  onToggle: () => void;
  onSetQty: (q: number) => void;
}) {
  const isEditable = !option.isRequired && !option.isIncluded;
  const supportsQty = option.maxQty > 1;

  return (
    <div
      className={cn(
        "flex items-start gap-4 border-b border-[var(--border-subtle)] p-5 last:border-0 transition-colors",
        selected && isEditable && "bg-[var(--gold-glow)]",
      )}
    >
      {/* Checkbox */}
      <div className="pt-0.5">
        {option.isRequired || option.isIncluded ? (
          <div className="flex h-5 w-5 items-center justify-center rounded border border-[var(--trinity-green)] bg-[var(--trinity-green)] text-white text-xs">
            ✓
          </div>
        ) : (
          <button
            onClick={onToggle}
            className={cn(
              "flex h-5 w-5 items-center justify-center rounded border transition-colors",
              selected
                ? "border-[var(--gold)] bg-[var(--gold)] text-[var(--bg-deep)]"
                : "border-[var(--border)] bg-[var(--bg-sunken)] hover:border-[var(--gold)]",
            )}
            aria-label={selected ? "Deselect" : "Select"}
          >
            {selected && <span className="text-xs font-bold">✓</span>}
          </button>
        )}
      </div>

      {/* Name + description */}
      <div className="flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <h4 className="font-semibold text-[var(--text-bright)]">
            {option.name}
          </h4>
          {option.partNumber && (
            <span className="text-[10px] font-mono text-[var(--text-muted)]">
              {option.partNumber}
            </span>
          )}
          {option.priceIsPlaceholder && (
            <span
              className="trinity-chip text-[9px]"
              style={{
                color: "var(--gold-light)",
                background: "var(--gold-glow)",
                border: "1px solid var(--gold-dark)",
              }}
              title="Estimated price — your rep will confirm"
            >
              Est.
            </span>
          )}
          {option.isRecurring && (
            <span className="trinity-chip trinity-chip-blue text-[9px]">
              Annual
            </span>
          )}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-dim)]">
          {option.description}
        </p>

        {supportsQty && selected && (
          <div className="mt-3 flex items-center gap-2">
            <label className="text-xs text-[var(--text-muted)]">Qty:</label>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onSetQty(qty - 1)}
                disabled={qty <= option.minQty}
                className="h-6 w-6 rounded border border-[var(--border)] text-sm text-[var(--text-dim)] hover:border-[var(--gold)] disabled:opacity-30"
              >
                −
              </button>
              <input
                type="number"
                value={qty}
                onChange={(e) => onSetQty(parseInt(e.target.value) || 0)}
                min={option.minQty}
                max={option.maxQty}
                className="w-14 rounded border border-[var(--border)] bg-[var(--bg-sunken)] px-2 py-0.5 text-center text-sm mono text-[var(--text-bright)]"
              />
              <button
                onClick={() => onSetQty(qty + 1)}
                disabled={qty >= option.maxQty}
                className="h-6 w-6 rounded border border-[var(--border)] text-sm text-[var(--text-dim)] hover:border-[var(--gold)] disabled:opacity-30"
              >
                +
              </button>
            </div>
            <span className="text-xs text-[var(--text-muted)]">
              max {option.maxQty}
            </span>
          </div>
        )}
      </div>

      {/* Price */}
      <div className="w-28 shrink-0 text-right">
        <div
          className={cn(
            "mono text-sm",
            option.isIncluded || option.price === 0
              ? "text-[var(--trinity-green)]"
              : option.price === null
                ? "text-[var(--text-muted)] italic text-xs"
                : "text-[var(--text-bright)] font-semibold",
          )}
        >
          {option.isIncluded || option.price === 0
            ? "Included"
            : formatPrice(option.price)}
        </div>
        {option.price !== null && option.price > 0 && supportsQty && selected && qty > 1 && (
          <div className="mt-0.5 text-[10px] text-[var(--text-muted)] mono">
            = {formatCurrency(option.price * qty)}
          </div>
        )}
        {option.isRecurring && option.price !== null && (
          <div className="text-[9px] text-[var(--text-muted)]">/ year</div>
        )}
      </div>
    </div>
  );
}
