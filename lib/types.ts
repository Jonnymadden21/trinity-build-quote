/**
 * Core types for Trinity Build-a-Quote
 */

export type SeriesId = "ai" | "ax1" | "ax2" | "ax-duo" | "ax4" | "ax5";

export interface Series {
  id: SeriesId;
  name: string;
  tagline: string;
  description: string;
  image: string;
  order: number;
}

export type MachineId =
  | "ai-1"
  | "ax1-12"
  | "ax1-18"
  | "ax2-16"
  | "ax2-24"
  | "ax2-16-duo"
  | "ax2-24-duo"
  | "ax4-12"
  | "ax4-12-hd"
  | "ax5-20"
  | "ax5-20-hd";

export interface Machine {
  id: MachineId;
  series: SeriesId;
  name: string;
  shortName: string;
  sub: string;
  description: string;
  basePrice: number;
  palletCount: number | null;
  maxPartDiameter: string;
  maxPartHeight: string;
  maxWeight: string;
  palletDiameter?: string;
  palletThickness?: string;
  zeroPointStuds?: number;
  loadDirection: "side" | "front" | "none";
  voltage: string;
  footprint: {
    width: string;
    depth: string;
    height: string;
  };
  image: string;
  secondMachineSupported: boolean;
  isLoader: boolean;
}

export type OptionCategory =
  | "base"
  | "integration"
  | "add-on"
  | "work-holding"
  | "installation"
  | "software"
  | "services";

export interface MachineOption {
  id: string;
  machineId: MachineId | "all" | SeriesId; // "all" = applies to every machine; series id = applies to all machines in that series
  category: OptionCategory;
  name: string;
  description: string;
  partNumber?: string;
  price: number | null; // null = "Contact rep for pricing"
  priceIsPlaceholder: boolean; // true = scaffolded price, needs real pricing from Trinity
  isIncluded: boolean; // included in base, shows in summary but not priced separately
  isRequired: boolean; // must be selected (e.g. Installation)
  defaultSelected: boolean; // pre-selected on page load
  maxQty: number;
  minQty: number;
  isRecurring: boolean; // for annual software subscriptions
  sortOrder: number;
}

export interface CompatibleCNC {
  machineId: MachineId | SeriesId | "all";
  manufacturer: string;
  model: string;
  entryDirection?: "side" | "front" | "both";
  notes?: string;
}

export interface SelectedOption {
  optionId: string;
  qty: number;
}

export interface QuoteConfiguration {
  machineId: MachineId;
  cncMachine: string;
  selectedOptions: SelectedOption[];
  discountPct?: number;
}

export interface QuoteTotals {
  baseTotal: number;
  optionsTotal: number;
  installationTotal: number;
  subtotal: number;
  discount: number;
  total: number;
  annualRecurring: number;
  hasPlaceholderPricing: boolean;
  hasCallForPricing: boolean;
}

export interface CustomerInfo {
  name: string;
  email: string;
  company?: string;
  phone?: string;
}

export interface Rep {
  id: string;
  name: string;
  email: string;
  phone?: string;
  territory?: string;
}

export interface SavedQuote {
  id: string;
  quoteNumber: string;
  config: QuoteConfiguration;
  totals: QuoteTotals;
  customer?: CustomerInfo;
  repId?: string;
  shareToken: string;
  pdfUrl?: string;
  status: "draft" | "sent" | "accepted";
  createdAt: string;
  updatedAt: string;
}
