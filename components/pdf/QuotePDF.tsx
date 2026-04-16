import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import type {
  CustomerInfo,
  Machine,
  MachineOption,
  SelectedOption,
  Series,
} from "@/lib/types";
import { calculateTotals, formatCurrency, formatPrice } from "@/lib/pricing";

/**
 * Trinity-branded PDF proposal.
 * Matches the existing Trinity proposal template:
 * - Gold border at top with Trinity triangle mark
 * - Itemized table with part numbers, descriptions, qty, unit price, sub-total
 * - Totals block, terms and conditions, signature block
 *
 * Uses react-pdf's built-in Helvetica + Courier for reliability.
 * Custom fonts can be added later by registering TTF files from /public/fonts/.
 */

const BODY_FONT = "Helvetica";
const MONO_FONT = "Courier";

const GOLD = "#D4A843";
const INK = "#1A1A1A";
const GREY = "#4A4A4A";
const LIGHT_GREY = "#E0E0E0";
const BG_GREY = "#F9F9F9";

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontFamily: BODY_FONT,
    fontSize: 10,
    color: INK,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    borderBottomWidth: 3,
    borderBottomColor: GOLD,
    paddingBottom: 14,
    marginBottom: 18,
  },
  logoBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoMark: {
    width: 36,
    height: 36,
    backgroundColor: GOLD,
    color: "#FFFFFF",
    fontWeight: 700,
    fontSize: 10,
    textAlign: "center",
    paddingTop: 11,
    borderRadius: 4,
  },
  logoText: {},
  brandName: {
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: 1.5,
  },
  brandSub: {
    fontSize: 8,
    color: GREY,
    marginTop: 1,
  },
  quoteHeading: {
    fontSize: 16,
    fontWeight: 700,
    color: INK,
    textAlign: "right",
  },
  quoteMetaRow: {
    fontSize: 9,
    color: GREY,
    textAlign: "right",
    marginTop: 2,
  },
  contactRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 30,
    marginBottom: 20,
  },
  contactBlock: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 9,
    fontWeight: 700,
    color: INK,
    marginBottom: 4,
  },
  contactLine: {
    fontSize: 9,
    color: INK,
    marginBottom: 1,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 700,
    color: INK,
    borderBottomWidth: 1,
    borderBottomColor: LIGHT_GREY,
    paddingBottom: 3,
    marginBottom: 8,
    marginTop: 4,
  },
  configGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  configBlock: {
    flex: 1,
    borderWidth: 1,
    borderColor: LIGHT_GREY,
    borderRadius: 4,
    padding: 10,
  },
  configHeader: {
    backgroundColor: BG_GREY,
    fontSize: 9,
    fontWeight: 700,
    padding: 4,
    marginTop: -10,
    marginLeft: -10,
    marginRight: -10,
    marginBottom: 6,
    textAlign: "center",
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  configLine: {
    fontSize: 8.5,
    color: INK,
    marginBottom: 2,
  },
  configBullet: {
    color: GREY,
  },
  table: {
    marginTop: 4,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: BG_GREY,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: LIGHT_GREY,
    paddingVertical: 5,
    paddingHorizontal: 6,
  },
  tableHeaderCell: {
    fontSize: 8,
    fontWeight: 700,
    color: GREY,
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },
  colPart: { width: "18%" },
  colDesc: { width: "50%" },
  colPrice: { width: "12%", textAlign: "right" },
  colQty: { width: "8%", textAlign: "right" },
  colSub: { width: "12%", textAlign: "right" },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: LIGHT_GREY,
    paddingVertical: 6,
    paddingHorizontal: 6,
  },
  cellTextMain: {
    fontSize: 8.5,
    color: INK,
    fontWeight: 600,
  },
  cellTextSub: {
    fontSize: 7.5,
    color: GREY,
    marginTop: 1,
    lineHeight: 1.3,
  },
  cellMono: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    color: INK,
  },
  cellIncluded: {
    fontFamily: BODY_FONT,
    fontSize: 8.5,
    color: "#4CAF50",
    fontWeight: 600,
  },
  totalsBlock: {
    marginTop: 16,
    alignItems: "flex-end",
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 40,
    fontSize: 9,
    marginBottom: 3,
  },
  totalsLabel: {
    fontSize: 9,
    color: GREY,
  },
  totalsValue: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: INK,
    minWidth: 70,
    textAlign: "right",
  },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 40,
    borderTopWidth: 2,
    borderTopColor: GOLD,
    paddingTop: 6,
    marginTop: 4,
  },
  grandTotalLabel: {
    fontSize: 11,
    fontWeight: 700,
    color: INK,
  },
  grandTotalValue: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: 700,
    color: INK,
    minWidth: 80,
    textAlign: "right",
  },
  footer: {
    position: "absolute",
    bottom: 24,
    left: 36,
    right: 36,
    borderTopWidth: 1,
    borderTopColor: LIGHT_GREY,
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7.5,
    color: GREY,
  },
  termsBox: {
    fontSize: 8,
    color: GREY,
    lineHeight: 1.4,
    marginTop: 12,
    padding: 10,
    backgroundColor: BG_GREY,
    borderRadius: 4,
  },
  termsTitle: {
    fontSize: 9,
    fontWeight: 700,
    color: INK,
    marginBottom: 4,
  },
  signatureBlock: {
    marginTop: 24,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: LIGHT_GREY,
  },
  signatureRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
    gap: 20,
  },
  signatureField: {
    flex: 1,
  },
  signatureLine: {
    borderBottomWidth: 0.8,
    borderBottomColor: INK,
    height: 24,
    marginBottom: 2,
  },
  signatureLabel: {
    fontSize: 8,
    color: GREY,
  },
  chip: {
    fontSize: 7,
    color: GOLD,
    fontWeight: 700,
    marginTop: 2,
  },
  placeholderNote: {
    fontSize: 8,
    color: "#C49A3A",
    marginTop: 6,
  },
});

export interface QuotePDFProps {
  series: Series;
  machine: Machine;
  options: MachineOption[];
  selectedOptions: SelectedOption[];
  cncMachine: string;
  customer: CustomerInfo;
  quoteNumber: string;
  date: string;
  repName?: string;
  repEmail?: string;
  repPhone?: string;
  discountPct?: number;
}

export function QuotePDF(props: QuotePDFProps) {
  const {
    series,
    machine,
    options,
    selectedOptions,
    cncMachine,
    customer,
    quoteNumber,
    date,
    repName = "Sales Team",
    repEmail = "sales@trinityautomation.com",
    repPhone = "(800) 762-6864",
    discountPct = 0,
  } = props;

  const totals = calculateTotals({
    machineId: machine.id,
    cncMachine,
    selectedOptions,
    discountPct,
  });

  // Build rows
  const rows: Array<{
    partNumber?: string;
    name: string;
    description: string;
    qty: number;
    price: number | null;
    isIncluded: boolean;
    isPlaceholder: boolean;
  }> = [];

  // Base system
  rows.push({
    partNumber: machine.id.toUpperCase(),
    name: `${machine.name} — Base System`,
    description:
      "Industrial robot, gripper, pallet storage, operator HMI, enclosure, safety, drying station, load station, and shipment prep. Full specs per attached datasheet.",
    qty: 1,
    price: machine.basePrice,
    isIncluded: false,
    isPlaceholder: false,
  });

  // Selected options
  for (const sel of selectedOptions) {
    const opt = options.find((o) => o.id === sel.optionId);
    if (!opt) continue;
    if (opt.category === "base") continue; // covered in base row above
    rows.push({
      partNumber: opt.partNumber ?? opt.id.toUpperCase(),
      name: opt.name + (opt.isRecurring ? " (Annual)" : ""),
      description: opt.description,
      qty: sel.qty,
      price: opt.price,
      isIncluded: opt.isIncluded,
      isPlaceholder: opt.priceIsPlaceholder,
    });
  }

  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoBlock}>
            <View style={styles.logoMark}>
              <Text>TRA</Text>
            </View>
            <View style={styles.logoText}>
              <Text style={styles.brandName}>TRINITY</Text>
              <Text style={styles.brandSub}>Automated Machine Tending</Text>
              <Text style={styles.brandSub}>
                Small/Medium Vertical Machining Centers
              </Text>
            </View>
          </View>
          <View>
            <Text style={styles.quoteHeading}>
              {series.id === "ai" ? "Ai " : "AX "}Automation Sales Quotation
            </Text>
            <Text style={styles.quoteMetaRow}>
              Quotation: {quoteNumber}
            </Text>
            <Text style={styles.quoteMetaRow}>Date: {date}</Text>
          </View>
        </View>

        {/* Contact blocks */}
        <View style={styles.contactRow}>
          <View style={styles.contactBlock}>
            <Text style={styles.contactLabel}>Prepared For:</Text>
            <Text style={styles.contactLine}>{customer.name}</Text>
            {customer.company && (
              <Text style={styles.contactLine}>{customer.company}</Text>
            )}
            {customer.phone && (
              <Text style={styles.contactLine}>{customer.phone}</Text>
            )}
            <Text style={styles.contactLine}>{customer.email}</Text>
          </View>
          <View style={styles.contactBlock}>
            <Text style={styles.contactLabel}>Trinity Contact:</Text>
            <Text style={styles.contactLine}>{repName}</Text>
            <Text style={styles.contactLine}>{repPhone}</Text>
            <Text style={styles.contactLine}>{repEmail}</Text>
            <Text style={styles.contactLine}>Trinity Automation</Text>
            <Text style={styles.contactLine}>
              4582 Brickell Privado, Ontario, CA 91761
            </Text>
          </View>
        </View>

        {/* Configuration summary */}
        <Text style={styles.sectionTitle}>Configuration Details</Text>
        <View style={styles.configGrid}>
          <View style={styles.configBlock}>
            <Text style={styles.configHeader}>Trinity Configuration</Text>
            <Text style={styles.configLine}>
              {machine.name}
            </Text>
            {machine.palletCount && (
              <Text style={styles.configLine}>
                <Text style={styles.configBullet}>• </Text>Pallet Stations –{" "}
                {machine.palletCount}
              </Text>
            )}
            <Text style={styles.configLine}>
              <Text style={styles.configBullet}>• </Text>Max Part Diameter –{" "}
              {machine.maxPartDiameter}
            </Text>
            <Text style={styles.configLine}>
              <Text style={styles.configBullet}>• </Text>Max Part Height –{" "}
              {machine.maxPartHeight}
            </Text>
            <Text style={styles.configLine}>
              <Text style={styles.configBullet}>• </Text>Max Weight –{" "}
              {machine.maxWeight}
            </Text>
            <Text style={styles.configLine}>
              <Text style={styles.configBullet}>• </Text>Footprint –{" "}
              {machine.footprint.width} × {machine.footprint.depth}
            </Text>
            <Text style={styles.configLine}>
              <Text style={styles.configBullet}>• </Text>Voltage – {machine.voltage}
            </Text>
          </View>
          <View style={styles.configBlock}>
            <Text style={styles.configHeader}>CNC Machine</Text>
            <Text style={styles.configLine}>{cncMachine || "TBD"}</Text>
            <Text style={styles.configLine}>
              <Text style={styles.configBullet}>• </Text>Controller – TBD
            </Text>
            <Text style={styles.configLine}>
              <Text style={styles.configBullet}>• </Text>Generation – TBD
            </Text>
            <Text style={styles.configLine}>
              <Text style={styles.configBullet}>• </Text>Automation Entry –{" "}
              {machine.loadDirection === "none"
                ? "Front"
                : machine.loadDirection.charAt(0).toUpperCase() +
                  machine.loadDirection.slice(1)}
            </Text>
          </View>
          <View style={styles.configBlock}>
            <Text style={styles.configHeader}>Logistics</Text>
            <Text style={styles.configLine}>
              <Text style={styles.configBullet}>• </Text>Lead Time – 8 weeks
            </Text>
            <Text style={styles.configLine}>
              <Text style={styles.configBullet}>• </Text>FOB – Shipping Point
            </Text>
            <Text style={styles.configLine}>
              <Text style={styles.configBullet}>• </Text>Shipping – Customer Supplied
            </Text>
            <Text style={styles.configLine}>
              <Text style={styles.configBullet}>• </Text>Shipment Prep – Trinity Supplied
            </Text>
            <Text style={styles.configLine}>
              <Text style={styles.configBullet}>• </Text>Payment: 20% Down / 70%
              Ship / 10% Production
            </Text>
          </View>
        </View>

        {/* Line item table */}
        <Text style={styles.sectionTitle}>Standard Products &amp; Services</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.colPart]}>
              Part Number
            </Text>
            <Text style={[styles.tableHeaderCell, styles.colDesc]}>
              Description
            </Text>
            <Text style={[styles.tableHeaderCell, styles.colPrice]}>
              Unit Price
            </Text>
            <Text style={[styles.tableHeaderCell, styles.colQty]}>Qty</Text>
            <Text style={[styles.tableHeaderCell, styles.colSub]}>
              Sub-Total
            </Text>
          </View>

          {rows.map((row, i) => {
            const unitPriceDisplay =
              row.isIncluded || row.price === 0
                ? "Included"
                : row.price === null
                  ? "Call"
                  : formatPrice(row.price);
            const subtotalDisplay =
              row.isIncluded || row.price === 0
                ? "Included"
                : row.price === null
                  ? "Call"
                  : formatCurrency(row.price * row.qty);
            return (
              <View key={i} style={styles.tableRow}>
                <View style={styles.colPart}>
                  <Text style={styles.cellTextMain}>{row.partNumber}</Text>
                  {row.isPlaceholder && <Text style={styles.chip}>EST.</Text>}
                </View>
                <View style={styles.colDesc}>
                  <Text style={styles.cellTextMain}>{row.name}</Text>
                  <Text style={styles.cellTextSub}>{row.description}</Text>
                </View>
                <View style={styles.colPrice}>
                  <Text
                    style={
                      row.isIncluded || row.price === 0
                        ? styles.cellIncluded
                        : styles.cellMono
                    }
                  >
                    {unitPriceDisplay}
                  </Text>
                </View>
                <View style={styles.colQty}>
                  <Text style={styles.cellMono}>{row.qty}</Text>
                </View>
                <View style={styles.colSub}>
                  <Text
                    style={
                      row.isIncluded || row.price === 0
                        ? styles.cellIncluded
                        : styles.cellMono
                    }
                  >
                    {subtotalDisplay}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Totals */}
        <View style={styles.totalsBlock}>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>System Price:</Text>
            <Text style={styles.totalsValue}>
              {formatCurrency(totals.subtotal)}
            </Text>
          </View>
          {totals.discount > 0 && (
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>
                Discount ({discountPct}%):
              </Text>
              <Text
                style={[styles.totalsValue, { color: "#C49A3A" }]}
              >
                -{formatCurrency(totals.discount)}
              </Text>
            </View>
          )}
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Tax:</Text>
            <Text style={styles.totalsValue}>TBD</Text>
          </View>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Approx. Freight:</Text>
            <Text style={styles.totalsValue}>TBD</Text>
          </View>
          <View style={styles.totalsRow}>
            <Text style={styles.totalsLabel}>Approx. Rigging:</Text>
            <Text style={styles.totalsValue}>TBD</Text>
          </View>
          <View style={styles.grandTotalRow}>
            <Text style={styles.grandTotalLabel}>Total:</Text>
            <Text style={styles.grandTotalValue}>
              {formatCurrency(totals.total)}
            </Text>
          </View>
          {totals.annualRecurring > 0 && (
            <View style={[styles.totalsRow, { marginTop: 6 }]}>
              <Text style={styles.totalsLabel}>
                Annual Recurring (Year 2+):
              </Text>
              <Text style={styles.totalsValue}>
                {formatCurrency(totals.annualRecurring)}/yr
              </Text>
            </View>
          )}
        </View>

        {totals.hasPlaceholderPricing && (
          <Text style={styles.placeholderNote}>
            * Items marked EST. use estimated pricing — final pricing to be
            confirmed by your Trinity representative.
          </Text>
        )}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text>
            Trinityautomation.com · Sales@trinityautomation.com · (800) 762-6864
          </Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} / ${totalPages}`
            }
          />
        </View>
      </Page>

      {/* Page 2: Terms */}
      <Page size="LETTER" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.logoBlock}>
            <View style={styles.logoMark}>
              <Text>TRA</Text>
            </View>
            <View style={styles.logoText}>
              <Text style={styles.brandName}>TRINITY</Text>
              <Text style={styles.brandSub}>Automation Proposal</Text>
            </View>
          </View>
          <View>
            <Text style={styles.quoteMetaRow}>
              Quotation: {quoteNumber}
            </Text>
            <Text style={styles.quoteMetaRow}>Date: {date}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Terms &amp; Conditions</Text>

        <View style={styles.termsBox}>
          <Text style={styles.termsTitle}>General Assumptions</Text>
          <Text>
            (1) Client provides utility connections (electricity and clean dry
            shop air) to specified locations. (2) Trinity is not responsible for
            local permits — city, fire, environmental, seismic, etc. are the
            sole responsibility of the client. (3) Trinity is not responsible
            for building alterations required for installation. (4) Trinity is
            not responsible for structural engineering calculations. (5)
            Installation hours are budgeted during normal business hours 8:00
            AM – 5:00 PM. (6) Client provides level flooring for equipment
            mounting. (7) Client provides Seismic Engineering &amp; Title 24
            calculations if required.
          </Text>
        </View>

        <View style={styles.termsBox}>
          <Text style={styles.termsTitle}>Warranty</Text>
          <Text>
            Trinity Robotics Automation, LLC warranties the purchased materials
            and workmanship to be free of defects for one (1) year from the date
            of SAT run-off sign-off or production start, whichever happens
            first. Does not apply to used equipment.
          </Text>
        </View>

        <View style={styles.termsBox}>
          <Text style={styles.termsTitle}>Lead Time &amp; Payment Terms</Text>
          <Text>
            Lead time of approximately 8 weeks from receipt and acceptance of
            Client purchase order, down payment, and contractual signature.
            Payment schedule: 20% down (due upon invoice), 70% at shipment
            (Net 10), 10% at production start (Net 30). Price valid for 60 days
            from quotation date.
          </Text>
        </View>

        <View style={styles.termsBox}>
          <Text style={styles.termsTitle}>Shipping, Freight &amp; Rigging</Text>
          <Text>
            All shipment, freight, and rigging costs are the responsibility of
            the client and will be billed on a separate invoice.
          </Text>
        </View>

        <View style={styles.termsBox}>
          <Text style={styles.termsTitle}>Contract &amp; Liability</Text>
          <Text>
            Trinity retains a purchase money security interest in the goods.
            Late payments subject to 1.5% per month finance charge. Trinity&apos;s
            liability is limited to the purchase price. Consequential,
            incidental, and indirect damages excluded. Financing is the
            responsibility of Customer. No contract results from this order
            until accepted by the General Manager of Trinity Robotics
            Automation, LLC.
          </Text>
        </View>

        <View style={styles.signatureBlock}>
          <Text style={styles.contactLabel}>
            I agree to the stated Terms and Conditions
          </Text>
          <View style={styles.signatureRow}>
            <View style={styles.signatureField}>
              <View style={styles.signatureLine} />
              <Text style={styles.signatureLabel}>Signature</Text>
            </View>
            <View style={styles.signatureField}>
              <View style={styles.signatureLine} />
              <Text style={styles.signatureLabel}>Title</Text>
            </View>
            <View style={styles.signatureField}>
              <View style={styles.signatureLine} />
              <Text style={styles.signatureLabel}>Date</Text>
            </View>
          </View>
        </View>

        <View style={{ marginTop: 20 }}>
          <Text style={styles.contactLabel}>
            Trinity Robotics Automation, LLC. Use Only.
          </Text>
          <View style={styles.signatureRow}>
            <View style={styles.signatureField}>
              <View style={styles.signatureLine} />
              <Text style={styles.signatureLabel}>Signature</Text>
            </View>
            <View style={styles.signatureField}>
              <View style={styles.signatureLine} />
              <Text style={styles.signatureLabel}>Title</Text>
            </View>
            <View style={styles.signatureField}>
              <View style={styles.signatureLine} />
              <Text style={styles.signatureLabel}>Date</Text>
            </View>
          </View>
        </View>

        <View style={styles.footer} fixed>
          <Text>
            Trinityautomation.com · Sales@trinityautomation.com · (800) 762-6864
          </Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Page ${pageNumber} / ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
