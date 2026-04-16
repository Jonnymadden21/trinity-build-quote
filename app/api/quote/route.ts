import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { getMachine } from "@/lib/data/machines";
import { calculateTotals } from "@/lib/pricing";
import { createServiceClient } from "@/lib/supabase/server";
import { hasSupabaseService } from "@/lib/env";
import { generateQuoteNumber } from "@/lib/utils";
import type { SelectedOption, CustomerInfo } from "@/lib/types";

export const runtime = "nodejs";

interface Body {
  machineId: string;
  cncMachine: string;
  selectedOptions: SelectedOption[];
  customer?: CustomerInfo;
  discountPct?: number;
  repId?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Body;
    const machine = getMachine(body.machineId);
    if (!machine) {
      return NextResponse.json({ error: "Invalid machine" }, { status: 400 });
    }

    const totals = calculateTotals({
      machineId: machine.id,
      cncMachine: body.cncMachine,
      selectedOptions: body.selectedOptions,
      discountPct: body.discountPct,
    });

    const shareToken = nanoid(12);
    const quoteNumber = generateQuoteNumber(
      body.customer?.company || body.customer?.name || "TRN",
      machine.shortName,
    );

    // If Supabase isn't configured, return a local-only share token so the
    // flow still works during development without backend creds.
    if (!hasSupabaseService()) {
      return NextResponse.json({
        shareToken,
        quoteNumber,
        persisted: false,
        note: "Supabase not configured — quote not persisted",
      });
    }

    const supabase = createServiceClient();
    const { error } = await supabase.from("quotes").insert({
      quote_number: quoteNumber,
      machine_id: machine.id,
      cnc_machine: body.cncMachine,
      selected_options: body.selectedOptions,
      base_total: totals.baseTotal,
      options_total: totals.optionsTotal,
      installation_total: totals.installationTotal,
      subtotal: totals.subtotal,
      discount_pct: body.discountPct ?? 0,
      discount_amount: totals.discount,
      total: totals.total,
      annual_recurring: totals.annualRecurring,
      customer_name: body.customer?.name ?? null,
      customer_email: body.customer?.email ?? null,
      customer_company: body.customer?.company ?? null,
      customer_phone: body.customer?.phone ?? null,
      rep_id: body.repId ?? null,
      share_token: shareToken,
      status: "draft",
    });

    if (error) {
      console.error("Quote save error:", error);
      return NextResponse.json(
        { error: "Failed to save quote", detail: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      shareToken,
      quoteNumber,
      persisted: true,
    });
  } catch (err) {
    console.error("Quote API error:", err);
    return NextResponse.json(
      { error: "Save failed", detail: String(err) },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "Missing token" }, { status: 400 });
  }
  if (!hasSupabaseService()) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 503 },
    );
  }
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("quotes")
    .select("*")
    .eq("share_token", token)
    .maybeSingle();
  if (error || !data) {
    return NextResponse.json({ error: "Quote not found" }, { status: 404 });
  }
  return NextResponse.json(data);
}
