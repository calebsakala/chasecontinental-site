export type RouteMeta = {
  title: string;
  description: string;
  image: string;
  /** Alt text for the preview image; defaults to DEFAULT_IMAGE_ALT. */
  imageAlt?: string;
  /** Canonical path when this route duplicates another (an alias). */
  canonicalPath?: string;
};

export const SITE_ORIGIN = "https://chasecontinental.com";
// 1200x630 link-preview card (public/og-image.png). Every route uses it unless
// it supplies its own 1200x630 image; og:image:width/height assume that size.
export const DEFAULT_IMAGE = "/og-image.png";
export const DEFAULT_IMAGE_ALT = "Chase Continental: Where AI becomes operational.";
export const ORG_NAME = "Chase Continental (Pty) Ltd";
// Official profiles the site itself links to (footer). Add others only once
// the site links them too.
export const ORG_SAME_AS = ["https://www.linkedin.com/company/chase-continental"];

export const DEFAULT_META: RouteMeta = {
  title: "Chase Continental: Where AI becomes operational",
  description:
    "Chase Continental is an AI studio in Cape Town. We redesign how organisations work, then build reliable AI automation and custom software that runs in production.",
  image: DEFAULT_IMAGE,
};

export const ROUTE_META: Record<string, RouteMeta> = {
  "/": {
    title: "Chase Continental: Where AI becomes operational",
    description:
      "We build software that changes the way people work: AI strategy, the right tooling, and reliable AI automation for organisations ready to scale.",
    image: DEFAULT_IMAGE,
  },
  "/products": {
    title: "Chase Agents & OptiWeb: Our Products | Chase Continental",
    description:
      "Chase Agents: reliable AI automation with the flexibility of AI and the reliability of code. OptiWeb: web design and Google Business Profile management.",
    image: DEFAULT_IMAGE,
  },
  "/resources": {
    title: "Resources & Insights | Chase Continental",
    description:
      "Checklists, calculators, playbooks and points of view on building AI automation that survives contact with real operations.",
    image: DEFAULT_IMAGE,
  },
  "/resources/charles": {
    title: "Charles K. Chirongoma: Building organizations that think | Chase Continental",
    description:
      "Charles K. Chirongoma designs how organisations make decisions, then builds the systems that execute them. The thesis behind Chase Agents, OptiWeb and Precinct.",
    image: DEFAULT_IMAGE,
  },
  "/resources/heineken-case-study": {
    title: "Heineken Circular Economy Programme: Case Study | Chase Continental",
    description:
      "With Greenway Africa, we cleaned and structured messy field data from HEINEKEN Beverages' glass-recovery programme into a governed monthly reporting system.",
    image: DEFAULT_IMAGE,
  },
  "/resources/ccid-case-study": {
    title: "CCID Digital Transformation: Case Study | Chase Continental",
    description:
      "How CCID moved manual workflows into a modern operational system, with automation and visibility across the whole organisation.",
    image: DEFAULT_IMAGE,
  },
  // Static page in public/case-study/. The key has no trailing slash because
  // the edge function normalises the path before looking it up.
  "/case-study": {
    title: "Moya App: AI Enablement Case Study | Chase Continental",
    description:
      "How Moya App moved a weeks-long market-research delivery cycle onto AI automation, and what it took to make it run reliably.",
    image: DEFAULT_IMAGE,
  },
  "/blogs": {
    title: "Blog | Chase Continental",
    description:
      "Points of view on AI in production, operational design, and building systems that make organisations more capable over time.",
    image: DEFAULT_IMAGE,
  },
  "/blog/why-most-ai-projects-fail-inside-organizations": {
    title: "Why Most AI Projects Fail Inside Organizations | Chase Continental",
    description:
      "Most enterprise AI projects do not fail because the models are weak. They fail because the organization was never structured to absorb them. Here is what…",
    image: DEFAULT_IMAGE,
  },
  "/blog/the-shift-from-tools-to-agent-systems": {
    title: "The Shift From Tools to Agent Systems | Chase Continental",
    description:
      "The market talks about AI agents as if they were smarter chatbots. They are not. The real shift is from tools you operate to systems that execute, and the…",
    image: DEFAULT_IMAGE,
  },
  "/blog/why-reliable-ai-matters-more-than-powerful-ai": {
    title: "Why Reliable AI Matters More Than Powerful AI | Chase Continental",
    description:
      "In a lab, power wins. In an operation, reliability wins. A system that is right ninety-nine times and unpredictable once is not ninety-nine percent good. It…",
    image: DEFAULT_IMAGE,
  },
  "/blog/the-production-possibility-frontier-of-organizations": {
    title: "The Production Possibility Frontier of Organizations | Chase Continental",
    description:
      "Every organization sits on a curve between the work it must do by hand and the outcomes it can produce. Automation does not just make you faster. Done…",
    image: DEFAULT_IMAGE,
  },
  "/blog/intelligence-as-operating-expenditure": {
    title: "Intelligence as Operating Expenditure | Chase Continental",
    description:
      "For most of history, judgment was a fixed cost tied to headcount. AI changes the accounting. Intelligence is becoming something you can meter, and that…",
    image: DEFAULT_IMAGE,
  },
  "/blog/designing-organizations-that-think": {
    title: "Designing Organizations That Think | Chase Continental",
    description:
      "The goal was never digital transformation. It was building an organization that becomes more capable over time, where knowledge compounds instead of walking…",
    image: DEFAULT_IMAGE,
  },
  "/resources/ai-roi-calculator": {
    title: "AI Automation ROI Calculator | Chase Continental",
    description:
      "Estimate your AI automation ROI with grounded, illustrative projections across 12+ sectors, based on revenue and headcount. Not a guarantee.",
    image: DEFAULT_IMAGE,
  },
  "/resources/deterministic-blueprint": {
    title: "Deterministic Automation Blueprint | Chase Continental",
    description:
      "A fill-in-the-blank template to turn messy work into a repeatable, reliable workflow.",
    image: DEFAULT_IMAGE,
  },
  "/resources/silo-audit-checklist": {
    title: "AI Agent Silo Checklist | Chase Continental",
    description:
      "A 20-point assessment to uncover whether your AI initiatives are creating new silos, with an operating-layer action plan.",
    image: DEFAULT_IMAGE,
  },
  "/resources/transformation-playbook": {
    title: "AI Transformation Playbook | Chase Continental",
    description:
      "A practical guide to shipping reliable AI automation without failed pilots, wasted budget, or chaos.",
    image: DEFAULT_IMAGE,
  },
  "/resources/reliability-assessment": {
    title: "Production Reliability Assessment | Chase Continental",
    description:
      "A 5-minute assessment to see whether your automation can hold up in production, with your next steps mapped.",
    image: DEFAULT_IMAGE,
  },
  "/resources/orchestration-swipe-file": {
    title: "Automation Workflow Swipe File | Chase Continental",
    description:
      "15 workflow patterns you can adapt across logistics, supply chain, BPO, and e-commerce.",
    image: DEFAULT_IMAGE,
  },
  "/resources/peak-season-survival-guide": {
    title: "Peak Season Survival Guide | Chase Continental",
    description:
      "Keep workflows stable when volume spikes, with a checklist for peak-season reliability.",
    image: DEFAULT_IMAGE,
  },
  "/resources/5-day-pilot-challenge": {
    title: "5-Day Automation Pilot Guide | Chase Continental",
    description:
      "Map one workflow, define metrics, and move into deterministic execution in five days.",
    image: DEFAULT_IMAGE,
  },
  "/resources/neutral-vs-proprietary-scorecard": {
    title: "Neutral vs Proprietary Scorecard | Chase Continental",
    description:
      "Score your stack in 5 minutes. See lock-in risk and the fastest path to reliable automation.",
    image: DEFAULT_IMAGE,
  },
  "/resources/shopify-ops-automation": {
    title: "Shopify Ops Automation | Chase Continental",
    description:
      "Orders, inventory, fulfilment, returns, support, and finance, orchestrated with reliable AI automation.",
    image: DEFAULT_IMAGE,
  },
  // Older alias of /resources/ai-roi-calculator: same page, so point the
  // canonical at the main URL instead of competing with it.
  "/resources/automation-roi-calculator": {
    title: "Automation ROI Calculator | Chase Continental",
    description:
      "Pick your sector and size to see illustrative savings, ROI and payback ranges for AI automation. Grounded estimates, not a guarantee.",
    image: DEFAULT_IMAGE,
    canonicalPath: "/resources/ai-roi-calculator",
  },
  "/book": {
    title: "Book a meeting | Chase Continental",
    description:
      "Pick a time to talk. On a first call we look at how one part of your work runs today, what software could take over, and what the next step would be.",
    image: DEFAULT_IMAGE,
  },
  "/privacy": {
    title: "Privacy Policy | Chase Continental",
    description: "How Chase Continental collects, uses, and protects your data.",
    image: DEFAULT_IMAGE,
  },
  "/terms": {
    title: "Terms of Service | Chase Continental",
    description:
      "The terms that apply to the websites, apps and services of Chase Continental, including the Chase Agents platform.",
    image: DEFAULT_IMAGE,
  },
};

// Served for paths that match no route in the app. The edge function answers
// these with HTTP 404 and noindex; the SPA renders the branded NotFound page.
export const NOT_FOUND_META: RouteMeta = {
  title: "Page not found | Chase Continental",
  description:
    "This page does not exist or has moved. Head back to Chase Continental, where AI becomes operational.",
  image: DEFAULT_IMAGE,
};

// Dynamic routes the app serves (react-router patterns in src/App.tsx).
// /blog/:slug posts come from Sanity or src/content/localArticles.ts.
export const DYNAMIC_ROUTE_PATTERNS: RegExp[] = [
  /^\/blog\/[^/]+$/,
  /^\/download\/[^/]+$/,
];

export function isKnownRoute(normalizedPath: string): boolean {
  return (
    normalizedPath in ROUTE_META ||
    DYNAMIC_ROUTE_PATTERNS.some((re) => re.test(normalizedPath))
  );
}

/** schema.org Organization for the homepage. */
export function organizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: ORG_NAME,
    alternateName: "Chase Continental",
    url: SITE_ORIGIN + "/",
    logo: SITE_ORIGIN + "/brand/logo-square-400.png",
    slogan: "Where AI becomes operational.",
    email: "charles@chasecontinental.com",
    sameAs: ORG_SAME_AS,
  };
}
