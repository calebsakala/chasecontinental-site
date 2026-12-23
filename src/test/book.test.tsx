/** Book a meeting (the owner, 23 Dec 2026): our line and a first call's contents above the calendar, a plain link always there. */
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import BookPage from "@/pages/BookPage";
import Header from "@/components/Header";
import { BOOKING_PAGE } from "@/lib/bookings";
import { ROUTE_META } from "../../netlify/edge-functions/lib/route-meta";

const read = (p: string) => readFileSync(path.resolve(__dirname, "../..", p), "utf8");

describe("the book a meeting page", () => {
  it("says who we are and what a first call covers above the calendar, with a plain link under it", () => {
    const { container } = render(<MemoryRouter><BookPage /></MemoryRouter>);
    const html = container.innerHTML;
    const frame = html.indexOf("<iframe");
    expect(html.indexOf("Building software that changes the way people work.")).toBeGreaterThan(-1);
    expect(html.indexOf("Building software that changes the way people work.")).toBeLessThan(frame);
    expect(html.indexOf("On a first call")).toBeLessThan(frame);
    expect(html.indexOf("Open the booking page")).toBeGreaterThan(frame);
    expect(container.querySelector("iframe")).toHaveAttribute("src", BOOKING_PAGE);
    expect(screen.getByRole("link", { name: "Open the booking page" })).toHaveAttribute("href", BOOKING_PAGE);
    expect(BOOKING_PAGE).toBe("https://bookings.cloud.microsoft/book/ChaseContinentalMeetings@chaseagents.com/");
  });

  it("is one press away from the header, the first screen and the closing call to action", () => {
    render(<MemoryRouter><Header /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Book a meeting" })).toHaveAttribute("href", "/book");
    expect(read("src/pages/LandingPage.tsx").match(/<Link to=\{BOOK_PATH\}>/g)).toHaveLength(2);
  });

  it("has its own link preview and is written out as a page of its own", () => {
    expect(ROUTE_META["/book"].title).toBe("Book a meeting | Chase Continental");
    expect(read("scripts/prerender.mjs")).toContain('new Set(["/terms", "/book"])');
  });

  it("is where every booking button on the site leads: no page keeps a calendar address of its own", () => {
    const files = readdirSync(path.resolve(__dirname, ".."), { recursive: true, encoding: "utf8" }).filter(
      (f) => /\.tsx?$/.test(f) && !f.startsWith("test"),
    );
    expect(files.length).toBeGreaterThan(50);
    const own = files.filter((f) => /calendar\.app\.google|bookings\.cloud\.microsoft/.test(read(`src/${f}`)));
    expect(own).toEqual(["lib/bookings.ts"]);
  });

  it("is named in the privacy policy with Microsoft's own statement, and Google Calendar is gone", () => {
    const policy = read("src/pages/PrivacyPolicy.tsx");
    expect(policy).toContain("Our booking system uses Microsoft Bookings");
    expect(policy).not.toMatch(/google/i);
    expect(policy).toContain("https://privacy.microsoft.com/privacystatement");
  });
});
