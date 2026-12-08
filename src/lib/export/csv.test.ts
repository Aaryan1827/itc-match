import assert from "node:assert/strict";
import { describe, it } from "vitest";

import { CSV_HEADERS, escapeCsvField, generateReconciliationCsv, UTF8_BOM } from "./csv";
import type { InvoiceResult } from "@/lib/gst/types";

describe("CSV export formula hardening", () => {
  it("prefixes strings starting with =, +, -, @, tab, or carriage return with an apostrophe", () => {
    assert.equal(escapeCsvField("=1+1"), "'=1+1");
    assert.equal(escapeCsvField("+123"), "'+123");
    assert.equal(escapeCsvField("-123"), "'-123");
    assert.equal(escapeCsvField("@SUM"), "'@SUM");
    assert.equal(escapeCsvField("\tcmd"), "'\tcmd");
    assert.equal(escapeCsvField("\rcmd"), `"'\rcmd"`);
  });

  it("leaves numeric values unprefixed and preserves BOM and columns", () => {
    assert.equal(escapeCsvField(1500), "1500.00");
    const row: InvoiceResult = {
      fileName: "\tinv.pdf",
      invoiceNumber: "\rINV-1",
      supplierName: "Acme Ltd",
      status: "clean",
      issues: [],
      taxAmount: 180,
      itcAtRisk: 0,
      matchedTo: null,
    };
    const csv = generateReconciliationCsv([row]);
    assert.ok(csv.startsWith(UTF8_BOM));
    const lines = csv.slice(UTF8_BOM.length).trim().split("\r\n");
    assert.equal(lines[0], CSV_HEADERS.join(","));
    assert.ok(lines[1]?.startsWith("'\tinv.pdf"));
  });
});
