/*
  LM05, Neutral Orchestration Swipe File
  Slug: /resources/orchestration-swipe-file
  Accent: cobalt | Highlight: neon-lime | Gold accents
*/

import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { ArrowRight, Lock, Download, Loader2, Zap, AlertTriangle, Lightbulb } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { queueResourceEmail } from "@/lib/resourceEmail";
import { toast } from "sonner";

import { BOOK_PATH } from "@/lib/bookings";
import PagePicture from "@/components/PagePicture";
import heroImage from "@/assets/swipefile-hero.jpg";

const ASSET_KEY = "orchestration-swipe-file";
const CHASE_AGENTS_URL = "https://chaseagents.com";

// Session tracking
const getSessionId = () => {
  let sid = sessionStorage.getItem("swipefile_session_id");
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem("swipefile_session_id", sid);
  }
  return sid;
};

const roleOptions = [
  "C-Suite (CEO, COO, CTO, CIO)",
  "SVP / VP Operations",
  "Director of Operations",
  "Director of Digital Transformation",
  "Head of IT / Technology",
  "Operations Manager",
  "Programme / Project Manager",
  "Process Improvement Lead",
  "Strategy / Operations Lead",
  "Business Analyst",
  "Team Lead / Senior Manager",
  "Other",
];

const industryOptions = [
  "E-commerce & Retail",
  "Healthcare & Life Sciences",
  "Financial Operations",
  "Manufacturing",
  "Logistics & Supply Chain",
  "BPO & Outsourcing",
  "Technology / SaaS",
  "Professional Operations",
  "Other",
];

const workflowInterestOptions = [
  "Order orchestration",
  "Inventory and fulfillment",
  "Support and case routing",
  "Finance and reconciliation",
  "Cross-system visibility",
  "Other",
];

const workflows = [
  {
    id: 1,
    title: "Automated Order Fulfillment",
    category: "E-commerce",
    description:
      "End-to-end order processing from receipt to delivery, stock checks, payment, labels, tracking.",
    breaksAt:
      "Inventory discrepancies or ERP/CRM integration lag cause over-promising.",
    tip: "Start with 20% of orders automated; use API contracts for all handoffs.",
  },
  {
    id: 2,
    title: "Predictive Inventory Replenishment",
    category: "Supply Chain",
    description:
      "AI forecasts demand and auto-triggers replenishment based on sales trends and external data.",
    breaksAt:
      "Unaccounted seasonal spikes cause overstocking; black-swan events bypass rules.",
    tip: "Combine ML models with IoT sensors; set manual overrides for anomaly thresholds.",
  },
  {
    id: 3,
    title: "AI-Optimized Delivery Routing",
    category: "Logistics",
    description:
      "Dynamic route planning using traffic, weather, load, and deadline constraints.",
    breaksAt:
      "Poor connectivity in rural areas; unexpected road closures break real-time data feeds.",
    tip: "Pilot in one region; cache last-known-good routes as fallback.",
  },
  {
    id: 4,
    title: "Robotic Warehouse Picking",
    category: "Logistics",
    description:
      "ML-guided robots for picking, sorting, and packing with optimized travel paths.",
    breaksAt:
      "Hardware failures or mismatched item sizes disrupt flow; high initial costs.",
    tip: "Start hybrid human-robot; use barcode integration to keep pick accuracy high.",
  },
  {
    id: 5,
    title: "RPA Invoice Processing",
    category: "BPO",
    description:
      "Automated data entry, validation, and reconciliation of invoices across formats.",
    breaksAt:
      "Non-standard formats cause OCR errors; security risks without encryption.",
    tip: "Deploy rule-based bots first, then layer in AI OCR; audit logs for compliance.",
  },
  {
    id: 6,
    title: "Real-Time Supply Chain Visibility",
    category: "Supply Chain",
    description:
      "End-to-end tracking via IoT and analytics with proactive delay alerts.",
    breaksAt:
      "Data silos between partners fragment visibility; IoT latency during peaks.",
    tip: "Use streaming data platforms; ensure API compatibility across all partners.",
  },
  {
    id: 7,
    title: "ML Demand Forecasting",
    category: "Big Data",
    description:
      "Analyzes historical and market data to predict sales incorporating promotions.",
    breaksAt:
      "Biased historical data leads to flawed predictions; ignores qualitative signals.",
    tip: "Train on diverse datasets; validate forecasts with A/B testing before scaling.",
  },
  {
    id: 8,
    title: "Automated Exception Management",
    category: "Operations",
    description:
      "Detects delays, quality failures, and anomalies then auto-reroutes or escalates.",
    breaksAt:
      "Over-reliance on static rules misses nuanced cases; escalation loops overwhelm teams.",
    tip: "Define clear thresholds; log all resolutions to train smarter ML models.",
  },
  {
    id: 9,
    title: "Streamlined Returns Processing",
    category: "E-commerce",
    description:
      "Automated return requests, inspections, refunds, and restocking workflows.",
    breaksAt:
      "High volume overwhelms systems; poor inventory sync causes double-counting.",
    tip: "Add photo verification via AI; track metrics to identify root-cause patterns.",
  },
  {
    id: 10,
    title: "Vendor Managed Inventory",
    category: "Supply Chain",
    description:
      "Suppliers auto-monitor and replenish stock based on shared real-time data.",
    breaksAt:
      "Trust issues in data sharing; delays if supplier systems are incompatible.",
    tip: "Establish SLAs with penalties; use secure API gateways; start with top 3 vendors.",
  },
  {
    id: 11,
    title: "Dynamic Pricing Engine",
    category: "E-commerce",
    description:
      "Real-time price adjustments based on demand, competition, and inventory levels.",
    breaksAt:
      "Rapid fluctuations alienate customers; regulatory hurdles in some markets.",
    tip: "Set min/max guardrails; test in low-stakes segments before rolling out.",
  },
  {
    id: 12,
    title: "Dead Stock Liquidation",
    category: "Supply Chain",
    description:
      "Identifies slow-movers and auto-triggers sales, bundling, or auction workflows.",
    breaksAt:
      "Misidentification of seasonal items; over-discounting erodes margins.",
    tip: "Use time-based thresholds with seasonal exclusion rules; analyze post-sale ROI.",
  },
  {
    id: 13,
    title: "Automated Customer Support",
    category: "BPO",
    description:
      "Routes queries to bots or specialist teams, automating common issue responses.",
    breaksAt:
      "Complex queries escalate poorly; AI hallucinations in unstructured responses.",
    tip: "Train on historical tickets; use sentiment analysis for smart escalation.",
  },
  {
    id: 14,
    title: "Compliance Auditing Workflow",
    category: "Operations",
    description:
      "Automated regulatory checks with report generation and flag escalation.",
    breaksAt:
      "Evolving laws outpace rules; incomplete data leads to false positives.",
    tip: "Update rule engines quarterly; integrate with legal databases for live feeds.",
  },
  {
    id: 15,
    title: "End-to-End Supply Chain Orchestration",
    category: "Supply Chain",
    description:
      "Agentic AI coordinates planning, execution, and optimization across all stages.",
    breaksAt:
      "Over-complexity in multi-agent systems; dependency on high-quality data.",
    tip: "Build modular agents; iterate based on feedback; natural language interfaces for ops.",
  },
];

const whatsInside = [
  { icon: Zap, text: "15 real workflow patterns across 5 industries" },
  { icon: AlertTriangle, text: '"Where it breaks" failure analysis for each' },
  { icon: Lightbulb, text: "Implementation tips you can use today" },
];

const faqs = [
  {
    question: "Is this really free?",
    answer:
      "Yes. We provide this swipe file to help teams build better automations. There's no catch, just useful patterns you can steal and adapt.",
  },
  {
    question: "Do I need technical skills to use these patterns?",
    answer:
      "No. Each pattern includes a high-level overview that operations leaders can use, plus implementation tips for engineering teams. It works for both audiences.",
  },
  {
    question: "What industries do these patterns cover?",
    answer:
      "Logistics, supply chain, BPO, e-commerce, and big data/analytics. Most patterns can be adapted across industries with minor modifications.",
  },
  {
    question: "How is this different from generic automation advice?",
    answer:
      "Every pattern includes real 'where it breaks' analysis from production deployments. We don't just tell you what to build, we tell you where it fails and how to prevent it.",
  },
];

const OrchestrationSwipeFile = () => {
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadForm, setLeadForm] = useState({
    name: "",
    email: "",
    company: "",
    role: "",
    industry: "",
    workflowInterest: "",
  });
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(false);

  const sessionId = getSessionId();

  const trackEvent = async (
    eventName: string,
    payload: Record<string, unknown> = {},
  ) => {
    try {
      await supabase.from("events").insert([
        {
          session_id: sessionId,
          event_name: eventName,
          event_payload: payload as Json,
        },
      ]);
    } catch (e) {
      console.error("Event tracking failed:", e);
    }
  };

  const handleGetSwipeFile = () => {
    trackEvent("swipefile_cta_click");
    setShowLeadForm(true);
  };

  const handleSubmit = async () => {
    if (!leadForm.name.trim() || !leadForm.email.trim()) {
      toast.error("Please fill in your name and email");
      return;
    }

    const trimmedName = leadForm.name.trim();
    const normalizedEmail = leadForm.email.toLowerCase().trim();
    const company = leadForm.company.trim() || null;

    setIsGeneratingPdf(true);
    trackEvent("swipefile_lead_submit", {
      name: trimmedName,
      email: normalizedEmail,
      company,
      role: leadForm.role,
      industry: leadForm.industry,
      workflow_interest: leadForm.workflowInterest || null,
    });

    try {
      // Upsert lead
      const { data: existingLead } = await supabase
        .from("leads")
        .select("id")
        .eq("email", normalizedEmail)
        .maybeSingle();

      let leadId = existingLead?.id;

      if (!leadId) {
        const { data: newLead, error: leadError } = await supabase
          .from("leads")
          .insert([
            {
              name: trimmedName,
              email: normalizedEmail,
              company,
              role: leadForm.role || null,
              vertical: leadForm.industry || null,
            },
          ])
          .select("id")
          .single();
        if (leadError) throw leadError;
        leadId = newLead?.id;
      }

      if (!leadId) {
        throw new Error("Could not create a lead for this download.");
      }

      // Generate PDF via edge function
      const response = await supabase.functions.invoke(
        "generate-swipefile-pdf",
        {
          body: {
            lead_id: leadId,
            name: trimmedName,
            email: normalizedEmail,
            company,
          },
        },
      );

      if (response.error) throw new Error(response.error.message);

      const url = response.data?.pdf_url;
      const filePath = response.data?.file_path;

      if (!url || !filePath) {
        throw new Error(
          "Swipe file generation returned an incomplete response.",
        );
      }

      await supabase.from("downloads").insert([
        {
          lead_id: leadId,
          asset_key: ASSET_KEY,
          file_path: filePath,
          downloaded_at: new Date().toISOString(),
        },
      ]);

      trackEvent("swipefile_download_complete", { file_path: filePath });
      queueResourceEmail({
        assetKey: ASSET_KEY,
        leadId,
        name: trimmedName,
        email: normalizedEmail,
        company,
        filePath,
      });

      setPdfUrl(url);
      setUnlocked(true);
      setShowLeadForm(false);
      toast.success("Swipe file unlocked! Downloading now…");
      window.open(url, "_blank");
    } catch (error) {
      console.error("Failed to generate swipe file:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const categoryColor = (cat: string) => {
    const map: Record<string, string> = {
      "E-commerce":
        "text-teal border-border bg-secondary",
      "Supply Chain": "text-teal border-border bg-secondary",
      Logistics: "text-foreground border-border bg-secondary",
      "Big Data": "text-teal border-border bg-secondary",
      BPO: "text-teal border-border bg-secondary",
      Operations: "text-teal border-border bg-secondary",
    };
    return map[cat] || "text-muted-foreground border-border bg-muted";
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Automation Workflow Swipe File (Free) | Chase Agents</title>
        <meta
          name="description"
          content="15 workflow patterns you can adapt across logistics, supply chain, BPO, and e-commerce with operating-layer execution principles."
        />
      </Helmet>

      <Header />

      {/* ───── HERO ───── */}
      <section className="relative overflow-hidden pt-28 pb-4 md:pt-36">
        

        {/* Floating orbs */}
        
        

        <div className="relative z-10 mx-auto max-w-5xl px-6 text-center">
          <span
            className="inline-block mb-6 rounded-chip border border-border bg-secondary px-5 py-2 text-sm font-semibold text-muted-foreground"
          >
            Free Swipe File
          </span>

          <h1
            className="text-4xl md:text-5xl lg:text-7xl font-semibold font-heading mb-6 leading-tight"
          >
            Steal 15 workflows{" "}
            <span className="text-teal">
              that actually work.
            </span>
          </h1>

          <p
            className="text-lg md:text-xl lg:text-2xl text-muted-foreground max-w-3xl mx-auto mb-10"
          >
            Real patterns for connecting tools, handling exceptions, and keeping
            work moving.
          </p>

          <div
            className="flex flex-col items-center gap-4"
          >
            <Button
              size="lg"
              onClick={handleGetSwipeFile}
              className="rounded-control"
            >
              Get the swipe file
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <span className="text-sm text-muted-foreground">
              Instant access · No spam
            </span>
          </div>
        </div>

        {/* Scroll indicator */}
        
        <PagePicture src={heroImage} alt="" />
      </section>

      {/* ───── PREVIEW GRID ───── */}
      <section className="py-14 md:py-24 px-6 bg-stone">
        <div className="mx-auto max-w-6xl">
          <div
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-semibold font-heading mb-4">
              Preview the Patterns
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Here's a taste of the 15 battle-tested workflow patterns inside.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workflows.map((wf, i) => {
              const isLocked = i >= 3 && !unlocked;
              return (
                <div
                  key={wf.id}
                  className="relative"
                >
                  <Card
                    className={`h-full bg-card border-border hover:border-border transition-all ${
                      isLocked ? "select-none" : ""
                    }`}
                  >
                    <CardContent
                      className={`p-6 ${isLocked ? "filter" : ""}`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-semibold text-muted-foreground">
                          #{wf.id}
                        </span>
                        <span
                          className={`text-xs font-semibold rounded-chip border px-2.5 py-0.5 ${categoryColor(wf.category)}`}
                        >
                          {wf.category}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold mb-3">{wf.title}</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        {wf.description}
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-start gap-2 text-sm">
                          <AlertTriangle className="h-4 w-4 text-foreground flex-shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">
                            <span className="font-medium text-foreground">
                              Breaks at:
                            </span>{" "}
                            {wf.breaksAt}
                          </span>
                        </div>
                        <div className="flex items-start gap-2 text-sm">
                          <Lightbulb className="h-4 w-4 text-teal flex-shrink-0 mt-0.5" />
                          <span className="text-muted-foreground">
                            <span className="font-medium text-foreground">
                              Tip:
                            </span>{" "}
                            {wf.tip}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Lock overlay */}
                  {isLocked && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-card rounded-control border border-border">
                      <Lock className="h-8 w-8 text-foreground mb-2" />
                      <span className="text-sm font-semibold text-foreground">
                        Unlock All 15
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!unlocked && (
            <div
              className="mt-12 text-center"
            >
              <Button
                size="lg"
                onClick={handleGetSwipeFile}
                className="rounded-control"
              >
                Unlock All 15 Patterns
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* ───── WHAT'S INSIDE ───── */}
      <section className="py-14 md:py-24 px-6">
        <div className="mx-auto max-w-5xl">
          <div
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-semibold font-heading mb-4">
              What's Inside
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to build resilient automation, stolen from real
              deployments.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {whatsInside.map((item, i) => (
              <div
                key={i}
              >
                <Card className="h-full bg-card border-border hover:border-border transition-all">
                  <CardContent className="p-8 text-center">
                    <div className="w-14 h-14 rounded-card bg-secondary flex items-center justify-center mx-auto mb-6">
                      <item.icon className="h-7 w-7 text-teal" />
                    </div>
                    <p className="text-lg font-semibold">{item.text}</p>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── WHY THIS MATTERS ───── */}
      <section className="py-14 md:py-24 px-6 bg-stone">
        <div className="mx-auto max-w-3xl text-center">
          <div
          >
            <h2 className="text-3xl md:text-4xl font-semibold font-heading mb-6">
              Why This Matters
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Most teams build one-off automations that fail at handoffs and
              exceptions. These patterns emphasize integration, resilience, and
              scalability, drawing on real deployments to help you move from{" "}
              <span className="font-semibold text-foreground">
                fragile demos to production-grade automation
              </span>
              .
            </p>
            <Card className="bg-secondary border-border">
              <CardContent className="p-8">
                <div className="grid grid-cols-3 gap-6 text-center">
                  {[
                    { stat: "Integration", label: "Where most failures happen" },
                    { stat: "Resilience", label: "Handle exceptions gracefully" },
                    { stat: "15+", label: "Proven patterns" },
                  ].map((s, i) => (
                    <div key={i}>
                      <div className="text-2xl md:text-3xl font-semibold text-teal">
                        {s.stat}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {s.label}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ───── OPT-IN CTA ───── */}
      <section className="py-14 md:py-24 px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div
          >
            <h2 className="text-3xl md:text-4xl font-semibold font-heading mb-4">
              Ready to steal these workflows?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Get the full swipe file with all 15 patterns, failure analysis,
              and implementation tips.
            </p>
            {pdfUrl ? (
              <Button
                size="lg"
                onClick={() => window.open(pdfUrl, "_blank")}
                className="rounded-control"
              >
                <Download className="mr-2 h-5 w-5" />
                Download Again
              </Button>
            ) : (
              <Button
                size="lg"
                onClick={handleGetSwipeFile}
                className="rounded-control"
              >
                Get the swipe file
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            )}
            <p className="mt-4 text-sm text-muted-foreground">
              Instant access · No spam
            </p>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                variant="outline"
                onClick={() => window.open(CHASE_AGENTS_URL, "_blank")}
              >
                Explore Chase Agents
              </Button>
              <Button
                variant="outline"
                onClick={() => window.open(BOOK_PATH, "_blank")}
              >
                Book a scoping call
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ───── FAQ ───── */}
      <section className="py-14 md:py-24 px-6 bg-stone">
        <div className="mx-auto max-w-3xl">
          <div
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-semibold font-heading mb-4">
              Frequently Asked Questions
            </h2>
          </div>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, i) => (
              <AccordionItem
                key={i}
                value={`faq-${i}`}
                className="border-border"
              >
                <AccordionTrigger className="text-left hover:text-teal text-lg">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-base">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* ───── LEAD CAPTURE MODAL ───── */}
      <Dialog open={showLeadForm} onOpenChange={setShowLeadForm}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Get the Swipe File</DialogTitle>
            <DialogDescription>
              Enter your details to unlock all 15 workflow patterns and download
              the full PDF.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sf-name">Name *</Label>
                <Input
                  id="sf-name"
                  placeholder="Your name"
                  value={leadForm.name}
                  onChange={(e) =>
                    setLeadForm((p) => ({ ...p, name: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sf-email">Work Email *</Label>
                <Input
                  id="sf-email"
                  type="email"
                  placeholder="you@company.com"
                  value={leadForm.email}
                  onChange={(e) =>
                    setLeadForm((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sf-company">Company</Label>
              <Input
                id="sf-company"
                placeholder="Your company"
                value={leadForm.company}
                onChange={(e) =>
                  setLeadForm((p) => ({ ...p, company: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sf-role">Your Role</Label>
                <Select
                  value={leadForm.role}
                  onValueChange={(v) => setLeadForm((p) => ({ ...p, role: v }))}
                >
                  <SelectTrigger id="sf-role">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roleOptions.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sf-industry">Industry</Label>
                <Select
                  value={leadForm.industry}
                  onValueChange={(v) =>
                    setLeadForm((p) => ({ ...p, industry: v }))
                  }
                >
                  <SelectTrigger id="sf-industry">
                    <SelectValue placeholder="Select industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {industryOptions.map((ind) => (
                      <SelectItem key={ind} value={ind}>
                        {ind}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sf-workflow-interest">
                Primary workflow interest
              </Label>
              <Select
                value={leadForm.workflowInterest}
                onValueChange={(v) =>
                  setLeadForm((p) => ({ ...p, workflowInterest: v }))
                }
              >
                <SelectTrigger id="sf-workflow-interest">
                  <SelectValue placeholder="Select workflow focus" />
                </SelectTrigger>
                <SelectContent>
                  {workflowInterestOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              className="w-full"
              onClick={handleSubmit}
              disabled={
                isGeneratingPdf ||
                !leadForm.name.trim() ||
                !leadForm.email.trim()
              }
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating PDF…
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Unlock & Download
                </>
              )}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              We respect your privacy. No spam, ever.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default OrchestrationSwipeFile;
