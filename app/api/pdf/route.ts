import { NextRequest, NextResponse } from "next/server";
import { renderToStream } from "@react-pdf/renderer";
import { QuotePDF } from "@/components/pdf/QuotePDF";
import { getMachine } from "@/lib/data/machines";
import { getSeries } from "@/lib/data/series";
import { getOptionsForMachine } from "@/lib/data/options";
import { generateQuoteNumber } from "@/lib/utils";
import type { SelectedOption, CustomerInfo } from "@/lib/types";
import React from "react";

export const runtime = "nodejs";

interface Body {
  machineId: string;
  cncMachine: string;
  selectedOptions: SelectedOption[];
  customer: CustomerInfo;
  discountPct?: number;
  repName?: string;
  repEmail?: string;
  repPhone?: string;
  quoteNumber?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Body;
    const machine = getMachine(body.machineId);
    if (!machine) {
      return NextResponse.json({ error: "Invalid machine" }, { status: 400 });
    }
    const series = getSeries(machine.series);
    if (!series) {
      return NextResponse.json({ error: "Invalid series" }, { status: 400 });
    }
    const options = getOptionsForMachine(machine.id, machine.series);

    const quoteNumber =
      body.quoteNumber ||
      generateQuoteNumber(
        body.customer.company || body.customer.name,
        machine.shortName,
      );

    const date = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    const pdfElement = React.createElement(QuotePDF, {
      series,
      machine,
      options,
      selectedOptions: body.selectedOptions,
      cncMachine: body.cncMachine,
      customer: body.customer,
      quoteNumber,
      date,
      repName: body.repName,
      repEmail: body.repEmail,
      repPhone: body.repPhone,
      discountPct: body.discountPct,
    });

    // react-pdf types expect a ReactElement<DocumentProps>; cast because
    // @react-pdf/renderer's generic doesn't pick up our Document subclass.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const stream = await renderToStream(pdfElement as any);

    // Convert Node.js Readable stream to web ReadableStream
    const chunks: Buffer[] = [];
    for await (const chunk of stream as AsyncIterable<Buffer>) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    return new NextResponse(buffer as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Trinity-Quote-${machine.shortName}-${quoteNumber}.pdf"`,
        "Content-Length": String(buffer.length),
      },
    });
  } catch (err) {
    console.error("PDF generation error:", err);
    return NextResponse.json(
      { error: "PDF generation failed", detail: String(err) },
      { status: 500 },
    );
  }
}
