import type {
  Machine,
  MachineOption,
  QuoteConfiguration,
  QuoteTotals,
  SelectedOption,
} from "@/lib/types";
import { getMachine } from "@/lib/data/machines";
import { getOptionsForMachine } from "@/lib/data/options";

export function calculateTotals(
  config: QuoteConfiguration,
): QuoteTotals {
  const machine = getMachine(config.machineId);
  if (!machine) {
    return emptyTotals();
  }

  const options = getOptionsForMachine(config.machineId, machine.series);

  const baseTotal = machine.basePrice;
  let optionsTotal = 0;
  let installationTotal = 0;
  let annualRecurring = 0;
  let hasPlaceholderPricing = false;
  let hasCallForPricing = false;

  for (const selected of config.selectedOptions) {
    const opt = options.find((o) => o.id === selected.optionId);
    if (!opt) continue;
    if (opt.isIncluded) continue; // bundled in base price

    if (opt.price === null) {
      hasCallForPricing = true;
      continue;
    }

    if (opt.priceIsPlaceholder) {
      hasPlaceholderPricing = true;
    }

    const subtotal = opt.price * selected.qty;

    if (opt.isRecurring) {
      annualRecurring += subtotal;
    } else if (opt.category === "installation") {
      installationTotal += subtotal;
    } else {
      optionsTotal += subtotal;
    }
  }

  const subtotal = baseTotal + optionsTotal + installationTotal;
  const discountPct = config.discountPct ?? 0;
  const discount = Math.round(subtotal * (discountPct / 100));
  const total = subtotal - discount;

  return {
    baseTotal,
    optionsTotal,
    installationTotal,
    subtotal,
    discount,
    total,
    annualRecurring,
    hasPlaceholderPricing,
    hasCallForPricing,
  };
}

export function emptyTotals(): QuoteTotals {
  return {
    baseTotal: 0,
    optionsTotal: 0,
    installationTotal: 0,
    subtotal: 0,
    discount: 0,
    total: 0,
    annualRecurring: 0,
    hasPlaceholderPricing: false,
    hasCallForPricing: false,
  };
}

export function defaultSelections(machine: Machine): SelectedOption[] {
  const options = getOptionsForMachine(machine.id, machine.series);
  return options
    .filter((o) => o.defaultSelected)
    .map((o) => ({ optionId: o.id, qty: o.minQty > 0 ? o.minQty : 1 }));
}

export function getOptionById(
  optionId: string,
  machine: Machine,
): MachineOption | undefined {
  const options = getOptionsForMachine(machine.id, machine.series);
  return options.find((o) => o.id === optionId);
}

export function formatCurrency(n: number): string {
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function formatPrice(n: number | null): string {
  if (n === null) return "Call for pricing";
  if (n === 0) return "Included";
  return formatCurrency(n);
}
