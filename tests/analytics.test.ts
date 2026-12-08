import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "vitest";

import { itcPosition, supplierBreakdown } from "../src/lib/gst/analytics";
import { rateConfig, stateCodes } from "../src/lib/gst/config";
import { reconcile } from "../src/lib/gst/reconcile";
import type { ExtractedInvoice, Gstr2bRow } from "../src/lib/gst/types";
import { mailtoUrl, whatsappUrl } from "../src/lib/share";

const load = <T>(path: string): T =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), "utf-8")) as T;

const fixtures = load<ExtractedInvoice[]>("../samples/extracted-fixtures.json");
const gstr2b = load<Gstr2bRow[]>("../samples/gstr-2b.json");
const summary = reconcile(fixtures, gstr2b, { rateConfig, stateCodes });

describe("analytics", () => {
  it("computes the ITC position breakdown across statuses", () => {
    const position = itcPosition(summary);
    assert.equal(position.claimNow, 21690);
    assert.equal(position.fixFirst, 31722);
    assert.equal(position.atRisk, 10674);
    assert.equal(position.review, 20016);
    assert.equal(position.total, 84102);
    assert.equal(position.atRisk, summary.itcAtRiskTotal);
  });

  it("orders supplier breakdown by contact priority and aggregates counts", () => {
    const rows = supplierBreakdown(summary.results);
    assert.equal(rows[0]?.supplierName, "Peenya Precision Tools");
    assert.equal(rows[0]?.itcAtRisk, 6228);

    const kothrud = rows.find((r) => r.supplierName === "Kothrud Packaging Works");
    assert.ok(kothrud);
    assert.equal(kothrud.invoiceCount, 2);
    assert.equal(kothrud.flaggedCount, 1);

    const names = rows.map((r) => r.supplierName);
    assert.equal(new Set(names).size, rows.length);
    assert.equal(
      rows.reduce((sum, r) => sum + r.invoiceCount, 0),
      summary.results.length,
    );
  });
});

describe("share links", () => {
  it("builds WhatsApp and mailto URLs without raw spaces and clips long messages", () => {
    const wa = whatsappUrl("Hello supplier, please check invoice INV-01");
    assert.ok(wa.startsWith("https://wa.me/?text="));
    assert.equal(wa.includes(" "), false);

    const mail = mailtoUrl(
      "Invoice follow-up: INV-01",
      "Hello supplier, please check invoice INV-01",
    );
    assert.ok(mail.startsWith("mailto:?subject="));
    assert.equal(mail.includes(" "), false);

    const longMessage = "A".repeat(5000);
    const waLong = whatsappUrl(longMessage);
    const mailLong = mailtoUrl("Invoice follow-up: INV-01", longMessage);
    const waDecoded = decodeURIComponent(waLong.replace("https://wa.me/?text=", ""));
    const mailBody = mailLong.split("&body=")[1] ?? "";
    const mailDecoded = decodeURIComponent(mailBody);

    assert.ok(waDecoded.length < 1600);
    assert.ok(mailDecoded.length < 1600);
  });
});
