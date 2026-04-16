import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { renderToStream } from "@react-pdf/renderer";
import React from "react";
import { QuotePDF } from "@/components/pdf/QuotePDF";
import { getMachine } from "@/lib/data/machines";
import { getSeries } from "@/lib/data/series";
import { getOptionsForMachine } from "@/lib/data/options";
import { calculateTotals, formatCurrency } from "@/lib/pricing";
import { generateQuoteNumber } from "@/lib/utils";
import { env, hasResend } from "@/lib/env";
import type { SelectedOption, CustomerInfo } from "@/lib/types";

export const runtime = "nodejs";

interface Body {
  machineId: string;
  cncMachine: string;
  selectedOptions: SelectedOption[];
  customer: CustomerInfo;
  discountPct?: number;
}

async function streamToBuffer(stream: AsyncIterable<Buffer>): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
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
    const totals = calculateTotals({
      machineId: machine.id,
      cncMachine: body.cncMachine,
      selectedOptions: body.selectedOptions,
      discountPct: body.discountPct,
    });
    const quoteNumber = generateQuoteNumber(
      body.customer.company || body.customer.name,
      machine.shortName,
    );
    const dateStr = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    // Render PDF
    const element = React.createElement(QuotePDF, {
      series,
      machine,
      options,
      selectedOptions: body.selectedOptions,
      cncMachine: body.cncMachine,
      customer: body.customer,
      quoteNumber,
      date: dateStr,
      discountPct: body.discountPct,
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const stream = await renderToStream(element as any);
    const pdfBuffer = await streamToBuffer(stream as AsyncIterable<Buffer>);

    if (!hasResend()) {
      return NextResponse.json(
        {
          error: "Email service not configured",
          note:
            "RESEND_API_KEY missing — please contact Trinity directly at sales@trinityautomation.com",
        },
        { status: 503 },
      );
    }

    const resend = new Resend(env.resendApiKey);

    const htmlBody = `
<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, system-ui, sans-serif; background:#2D2D2D; color:#E8E8E8; padding:24px;">
  <div style="max-width:600px; margin:0 auto; background:#3A3A3A; border-radius:12px; padding:32px; border:1px solid #4A4A4A;">
    <div style="border-bottom:2px solid #D4A843; padding-bottom:16px; margin-bottom:24px;">
      <div style="color:#D4A843; font-size:14px; letter-spacing:2px; font-weight:700;">TRINITY AUTOMATION</div>
      <div style="color:#888; font-size:11px; margin-top:4px;">Automated Machine Tending</div>
    </div>
    <h1 style="color:#fff; font-size:22px; margin:0 0 8px;">Your Trinity Quote is Ready</h1>
    <p style="color:#AAA; font-size:14px; margin:0 0 24px;">
      Hi ${body.customer.name.split(" ")[0] || "there"} — thanks for configuring a Trinity system. Your full quote is attached as a PDF.
    </p>

    <div style="background:#2D2D2D; border-radius:8px; padding:20px; margin-bottom:24px;">
      <table style="width:100%; font-size:14px; color:#E8E8E8;">
        <tr><td style="padding:4px 0; color:#888;">Machine</td><td style="padding:4px 0; text-align:right;"><strong style="color:#fff;">${machine.name}</strong></td></tr>
        <tr><td style="padding:4px 0; color:#888;">Your CNC</td><td style="padding:4px 0; text-align:right; color:#fff;">${body.cncMachine}</td></tr>
        <tr><td style="padding:4px 0; color:#888;">Quote #</td><td style="padding:4px 0; text-align:right; color:#D4A843; font-family:monospace;">${quoteNumber}</td></tr>
        <tr><td style="padding:12px 0 0; border-top:2px solid #D4A843; color:#fff; font-weight:700;">Total</td><td style="padding:12px 0 0; border-top:2px solid #D4A843; text-align:right; color:#D4A843; font-size:22px; font-weight:700; font-family:monospace;">${formatCurrency(totals.total)}</td></tr>
      </table>
      <div style="color:#666; font-size:11px; margin-top:8px;">+ tax, freight &amp; rigging TBD</div>
    </div>

    <div style="text-align:center; margin-bottom:24px;">
      <a href="tel:8007626864" style="display:inline-block; background:#D4A843; color:#1A1A1A; padding:12px 24px; border-radius:8px; text-decoration:none; font-weight:700;">Talk to a Trinity Specialist</a>
    </div>

    <div style="border-top:1px solid #4A4A4A; padding-top:16px; color:#666; font-size:12px;">
      <p style="margin:0 0 6px;">Questions? Call <a href="tel:8007626864" style="color:#D4A843;">(800) 762-6864</a> or email <a href="mailto:sales@trinityautomation.com" style="color:#D4A843;">sales@trinityautomation.com</a>.</p>
      <p style="margin:0;">Trinity Automation · 4582 Brickell Privado, Ontario, CA 91761 · Built in the USA since 2006.</p>
    </div>
  </div>
</body>
</html>
    `.trim();

    // Send to customer
    await resend.emails.send({
      from: `Trinity Automation <${env.fromEmail}>`,
      to: body.customer.email,
      subject: `Your Trinity Quote — ${machine.name} (${formatCurrency(totals.total)})`,
      html: htmlBody,
      attachments: [
        {
          filename: `Trinity-Quote-${machine.shortName}-${quoteNumber}.pdf`,
          content: pdfBuffer.toString("base64"),
        },
      ],
    });

    // Notify Trinity sales
    await resend.emails.send({
      from: `Trinity Quote Tool <${env.fromEmail}>`,
      to: env.salesEmail,
      subject: `New quote lead: ${body.customer.company || body.customer.name} — ${machine.name} — ${formatCurrency(totals.total)}`,
      html: `
<p>New quote configured via the Build-a-Quote tool.</p>
<ul>
  <li><strong>Customer:</strong> ${body.customer.name}${body.customer.company ? ` (${body.customer.company})` : ""}</li>
  <li><strong>Email:</strong> ${body.customer.email}</li>
  <li><strong>Phone:</strong> ${body.customer.phone || "—"}</li>
  <li><strong>Machine:</strong> ${machine.name}</li>
  <li><strong>CNC:</strong> ${body.cncMachine}</li>
  <li><strong>Quote #:</strong> ${quoteNumber}</li>
  <li><strong>Total:</strong> ${formatCurrency(totals.total)}</li>
</ul>
      `,
      attachments: [
        {
          filename: `Trinity-Quote-${machine.shortName}-${quoteNumber}.pdf`,
          content: pdfBuffer.toString("base64"),
        },
      ],
    });

    return NextResponse.json({ success: true, quoteNumber });
  } catch (err) {
    console.error("Email API error:", err);
    return NextResponse.json(
      { error: "Email failed", detail: String(err) },
      { status: 500 },
    );
  }
}
