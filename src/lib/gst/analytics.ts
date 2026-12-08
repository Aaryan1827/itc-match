import { round2 } from "./rules";
import type { InvoiceResult, ReconcileSummary, Status } from "./types";

/** Where the tax on this period's purchase invoices stands, in rupees. Indicative, not tax advice. */
export interface ItcPosition {
  claimNow: number;
  fixFirst: number;
  atRisk: number;
  review: number;
  total: number;
}

const BUCKET: Record<Status, keyof Omit<ItcPosition, "total">> = {
  clean: "claimNow",
  fixable: "fixFirst",
  itc_at_risk: "atRisk",
  needs_review: "review",
};

export function itcPosition(summary: ReconcileSummary): ItcPosition {
  const position: ItcPosition = { claimNow: 0, fixFirst: 0, atRisk: 0, review: 0, total: 0 };
  for (const result of summary.results) position[BUCKET[result.status]] += result.taxAmount;
  position.claimNow = round2(position.claimNow);
  position.fixFirst = round2(position.fixFirst);
  position.atRisk = round2(position.atRisk);
  position.review = round2(position.review);
  position.total = round2(position.claimNow + position.fixFirst + position.atRisk + position.review);
  return position;
}

export interface SupplierRow {
  supplierName: string;
  invoiceCount: number;
  flaggedCount: number;
  taxNotYetClaimable: number;
  itcAtRisk: number;
  worstStatus: Status;
}

const SEVERITY: Record<Status, number> = { clean: 0, fixable: 1, needs_review: 2, itc_at_risk: 3 };

/** One row per supplier, ordered by who the owner should contact first. */
export function supplierBreakdown(results: InvoiceResult[]): SupplierRow[] {
  const bySupplier = new Map<string, InvoiceResult[]>();
  for (const result of results) {
    const key = result.supplierName.trim() || "Unknown supplier";
    bySupplier.set(key, [...(bySupplier.get(key) ?? []), result]);
  }
  const rows = [...bySupplier].map(([supplierName, invoices]): SupplierRow => {
    const flagged = invoices.filter((i) => i.status !== "clean");
    const worst = invoices.reduce<Status>((w, i) => (SEVERITY[i.status] > SEVERITY[w] ? i.status : w), "clean");
    return {
      supplierName,
      invoiceCount: invoices.length,
      flaggedCount: flagged.length,
      taxNotYetClaimable: round2(flagged.reduce((sum, i) => sum + i.taxAmount, 0)),
      itcAtRisk: round2(invoices.reduce((sum, i) => sum + i.itcAtRisk, 0)),
      worstStatus: worst,
    };
  });
  return rows.sort(
    (a, b) =>
      b.itcAtRisk - a.itcAtRisk ||
      SEVERITY[b.worstStatus] - SEVERITY[a.worstStatus] ||
      b.taxNotYetClaimable - a.taxNotYetClaimable ||
      a.supplierName.localeCompare(b.supplierName),
  );
}
