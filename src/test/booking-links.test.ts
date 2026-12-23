/** The emails and PDFs send people to our own booking page (24 Dec 2026), so a change of calendar is made in one place. */
import { expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const DIR = path.resolve(__dirname, "../../supabase/functions");
const files = readdirSync(DIR, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts"));
const holding = (text: string) => files.filter((f) => readFileSync(path.join(DIR, f), "utf8").includes(text)).sort();

it("no email or PDF gives a calendar's own address; the four that offer a call give /book", () => {
  expect(files.length).toBeGreaterThan(10);
  expect(holding("calendar.app.google")).toEqual([]);
  expect(holding('"https://chasecontinental.com/book"')).toEqual([
    "generate-assessment-pdf/index.ts",
    "generate-audit-pdf/index.ts",
    "send-challenge-email/index.ts",
    "send-resource-email/index.ts",
  ]);
});
