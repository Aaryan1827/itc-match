import { AlertTriangle, CheckCircle2, CircleHelp, XCircle } from "lucide-react";
import { inr } from "@/lib/format";
import { itcPosition } from "@/lib/gst/analytics";
import type { ReconcileSummary } from "@/lib/gst/types";

interface ItcPositionCardsProps {
  summary: ReconcileSummary;
}

export function ItcPositionCards({ summary }: ItcPositionCardsProps) {
  const position = itcPosition(summary);

  const cards = [
    {
      id: "itc-claim-now",
      icon: CheckCircle2,
      iconClass: "text-success",
      label: "Claim now",
      value: inr.format(position.claimNow),
      description: "Clean invoices matching GSTR-2B",
    },
    {
      id: "itc-fix-first",
      icon: AlertTriangle,
      iconClass: "text-warning",
      label: "Fix first",
      value: inr.format(position.fixFirst),
      description: "Claimable after invoice or GSTR-2B fixes",
    },
    {
      id: "itc-at-risk",
      icon: XCircle,
      iconClass: "text-risk",
      label: "At risk",
      value: inr.format(position.atRisk),
      description: "Missing from GSTR-2B or invalid GSTIN",
    },
    {
      id: "itc-review",
      icon: CircleHelp,
      iconClass: "text-muted-foreground",
      label: "Review",
      value: inr.format(position.review),
      description: "Needs a quick check before claiming",
    },
  ];

  return (
    <section aria-labelledby="itc-position-heading" className="mt-8 print:hidden">
      <h2 id="itc-position-heading" className="mb-3 text-xl font-semibold tracking-tight">
        ITC position
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ id, icon: Icon, iconClass, label, value, description }) => (
          <div key={id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Icon aria-hidden className={`size-4 ${iconClass}`} />
              <p id={id} className="text-sm font-medium text-muted-foreground">
                {label}
              </p>
            </div>
            <p
              className="mt-2 text-2xl font-bold tabular-nums tracking-tight"
              aria-labelledby={`${id} itc-position-heading`}
            >
              {value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Indicative only, not tax advice. Confirm with your accountant before claiming.
      </p>
    </section>
  );
}
