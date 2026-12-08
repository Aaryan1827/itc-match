import { inr } from "@/lib/format";
import { supplierBreakdown } from "@/lib/gst/analytics";
import type { InvoiceResult } from "@/lib/gst/types";

interface WhoToCallFirstTableProps {
  results: InvoiceResult[];
}

export function WhoToCallFirstTable({ results }: WhoToCallFirstTableProps) {
  const rows = supplierBreakdown(results);

  return (
    <section aria-labelledby="who-to-call-heading" className="mt-8 print:hidden">
      <h2 id="who-to-call-heading" className="mb-3 text-xl font-semibold tracking-tight">
        Who to call first
      </h2>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
        <table className="w-full min-w-[600px] text-left text-sm">
          <caption className="sr-only">
            Suppliers ordered by contact priority based on ITC at risk and severity.
          </caption>
          <thead>
            <tr className="border-b border-border bg-secondary/50 text-xs uppercase tracking-wide text-muted-foreground">
              <th scope="col" className="px-4 py-3 font-semibold">
                Supplier
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                Invoices
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                Flagged
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                ITC at risk
              </th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">
                Not yet claimable
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.supplierName}
                className="border-b border-border transition-colors last:border-b-0 hover:bg-secondary/40"
              >
                <th scope="row" className="px-4 py-3 font-medium">
                  {row.supplierName}
                </th>
                <td className="px-4 py-3 text-right tabular-nums">{row.invoiceCount}</td>
                <td className="px-4 py-3 text-right tabular-nums">{row.flaggedCount}</td>
                <td className="px-4 py-3 text-right tabular-nums">{inr.format(row.itcAtRisk)}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {inr.format(row.taxNotYetClaimable)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
