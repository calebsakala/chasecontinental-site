import { useState, useEffect, useRef } from "react";
import { CheckCircle2, AlertTriangle, ArrowRight, Download, Lock, ChevronDown, ChevronUp, Eye, Network, ClipboardCheck, BarChart3, Bot, DollarSign, ShieldCheck, Scaling } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import type { Database, Json } from "@/integrations/supabase/types";
import { useToast } from "@/hooks/use-toast";
import { queueResourceEmail } from "@/lib/resourceEmail";
import { BOOK_PATH } from "@/lib/bookings";
import PagePicture from "@/components/PagePicture";
import siloHero from "@/assets/silo-audit-hero.jpg";

/* ─── Constants ─── */
const META_TITLE = "AI Agent Silo Checklist: Free Assessment | Chase Agents";
const META_DESC =
  "Uncover whether your AI initiatives are creating new silos. 20-point assessment with an operating-layer action plan.";
const CHASE_AGENTS_URL = "https://chaseagents.com";
const ASSET_KEY = "silo-audit-checklist";

type EventInsert = Database["public"]["Tables"]["events"]["Insert"];
type LeadInsert = Database["public"]["Tables"]["leads"]["Insert"];
type AuditRunInsert = Database["public"]["Tables"]["audit_runs"]["Insert"];
type DownloadInsert = Database["public"]["Tables"]["downloads"]["Insert"];

const getSessionId = () => {
  let sid = sessionStorage.getItem("cc_session_id");
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem("cc_session_id", sid);
  }
  return sid;
};

const getUtmParams = () => {
  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get("utm_source"),
    utm_medium: params.get("utm_medium"),
    utm_campaign: params.get("utm_campaign"),
  };
};

/* ─── 20 AI Agent Silo Checklist Items ─── */
const CHECKLIST_ITEMS = [
  // AI Visibility & Strategy
  {
    id: 1,
    category: "AI Visibility & Strategy",
    question:
      "Leadership has a single view of all AI and automation initiatives running across the organisation.",
  },
  {
    id: 2,
    category: "AI Visibility & Strategy",
    question:
      "We have a clear inventory of every AI agent, bot, and automated workflow currently in production.",
  },
  {
    id: 3,
    category: "AI Visibility & Strategy",
    question:
      "Each AI initiative has a defined, measurable business outcome it's tracked against, not just 'we're using AI.'",
  },
  {
    id: 4,
    category: "AI Visibility & Strategy",
    question:
      "When an AI agent fails or produces an incorrect result, the responsible owner or team is notified automatically.",
  },
  {
    id: 5,
    category: "AI Visibility & Strategy",
    question:
      "We have full visibility of our total AI spend, including tools, compute, licences, and internal time, across all teams.",
  },

  // System Connectivity & Data Flow
  {
    id: 6,
    category: "Connectivity & Data Flow",
    question:
      "Our AI agents can access data from multiple business systems, not just the one they were built for.",
  },
  {
    id: 7,
    category: "Connectivity & Data Flow",
    question:
      "When one AI workflow produces an output, it flows into downstream systems without manual handoff.",
  },
  {
    id: 8,
    category: "Connectivity & Data Flow",
    question:
      "Our AI tools share a common, high-quality data layer, they're not each working from their own inconsistent copy of the truth.",
  },
  {
    id: 9,
    category: "Connectivity & Data Flow",
    question:
      "We could swap out an AI vendor or model without rebuilding the workflows that depend on it.",
  },
  {
    id: 10,
    category: "Connectivity & Data Flow",
    question:
      "New AI capabilities can be integrated into our existing systems and workflows within weeks, not months.",
  },

  // Risk, Governance & Control
  {
    id: 11,
    category: "Risk & Governance",
    question:
      "There is a clear owner accountable for each AI agent's performance, accuracy, and business impact.",
  },
  {
    id: 12,
    category: "Risk & Governance",
    question:
      "AI-driven decisions that affect customers, finances, or compliance go through a structured review process.",
  },
  {
    id: 13,
    category: "Risk & Governance",
    question:
      "We have a documented escalation path for when an AI agent produces unexpected or harmful results.",
  },
  {
    id: 14,
    category: "Risk & Governance",
    question:
      "Our AI initiatives follow a consistent, organisation-wide framework for testing, rollout, and monitoring, not team-by-team improvisation.",
  },
  {
    id: 15,
    category: "Risk & Governance",
    question:
      "We know which AI agents handle sensitive data, and access is strictly controlled, audited, and compliant with regulations.",
  },

  // Scale-Readiness & Orchestration
  {
    id: 16,
    category: "Scale & Orchestration",
    question:
      "Our AI agents are orchestrated centrally, not managed as isolated projects by different teams.",
  },
  {
    id: 17,
    category: "Scale & Orchestration",
    question:
      "Teams that have built successful AI automations systematically share their learnings, patterns, and reusable components across the organisation.",
  },
  {
    id: 18,
    category: "Scale & Orchestration",
    question:
      "We could double our AI automation footprint without proportionally increasing the people managing it.",
  },
  {
    id: 19,
    category: "Scale & Orchestration",
    question:
      "Our current systems environment is documented well enough to onboard a new AI initiative without a discovery phase.",
  },
  {
    id: 20,
    category: "Scale & Orchestration",
    question:
      "We review and rationalise our AI agent portfolio on a regular cadence, retiring what doesn't perform.",
  },
];

const CATEGORIES = [
  "AI Visibility & Strategy",
  "Connectivity & Data Flow",
  "Risk & Governance",
  "Scale & Orchestration",
];
const CATEGORY_ICONS: Record<string, typeof Eye> = {
  "AI Visibility & Strategy": Bot,
  "Connectivity & Data Flow": Network,
  "Risk & Governance": ShieldCheck,
  "Scale & Orchestration": Scaling,
};

type AnswerValue = "yes" | "partially" | "no";
const ANSWER_OPTIONS: { value: AnswerValue; label: string; points: number }[] =
  [
    { value: "yes", label: "Yes", points: 2 },
    { value: "partially", label: "Partially", points: 1 },
    { value: "no", label: "No", points: 0 },
  ];

const ROLE_OPTIONS = [
  "C-Suite (CEO, COO, CTO, CIO)",
  "SVP / VP Operations",
  "Director of Operations",
  "Director of Digital Transformation",
  "Head of IT / Technology",
  "Operations Manager",
  "Programme / Project Manager",
  "Process Improvement Lead",
  "Strategy / Management Consultant",
  "Business Analyst",
  "Team Lead / Senior Manager",
  "Other",
];

const VERTICAL_OPTIONS = [
  "Logistics & Supply Chain",
  "BPO & Customer Operations",
  "E-commerce & Marketplaces",
  "Sales & Revenue Operations",
  "Mining & Natural Resources",
  "iGaming & Digital Entertainment",
  "Manufacturing",
  "Government & Public Sector",
  "Financial Operations",
  "Healthcare",
  "Other",
];

const AGENT_COUNT_OPTIONS = ["0-2", "3-5", "6-10", "11-25", "26+"];

const ORG_SIZE_OPTIONS = ["1-25", "26-100", "101-500", "501-2000", "2000+"];

const FAQ_ITEMS = [
  {
    q: "Who is this checklist designed for?",
    a: "Operations leaders, transformation leads, and senior managers at organisations that have started deploying AI agents or automation, and want to ensure those initiatives aren't creating new silos.",
  },
  {
    q: "How long does it take?",
    a: "About 10 minutes. Each item is a simple Yes / Partially / No response. You'll have your score and personalised action plan immediately.",
  },
  {
    q: "Do I need to be technical?",
    a: "Not at all. The questions focus on operational outcomes, governance, and business impact, not technical implementation details.",
  },
  {
    q: "Will you spam me?",
    a: "No. You'll receive your PDF results and optionally a short follow-up series with actionable tips. You can unsubscribe anytime.",
  },
  {
    q: "What if we haven't deployed AI agents yet?",
    a: "This checklist is most valuable for organisations that have already started AI automation. If you're in the planning phase, it will still highlight readiness gaps to address before you begin.",
  },
  {
    q: "What happens after I download the report?",
    a: "You'll get a personalised PDF with your overall score, category breakdowns, and prioritised recommendations. Then you can explore Chase Agents or book a scoping call for your workflow.",
  },
];

const trackEvent = async (
  eventName: string,
  payload: Json = {},
  leadId?: string,
) => {
  try {
    const eventRecord: EventInsert = {
      event_name: eventName,
      session_id: getSessionId(),
      lead_id: leadId || null,
      event_payload: payload,
    };

    await supabase.from("events").insert(eventRecord);
  } catch (e) {
    console.error("Event tracking error:", e);
  }
};

/* ─── Component ─── */
const SiloAuditChecklist = () => {
  const { toast } = useToast();
  const checklistRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const [phase, setPhase] = useState<
    "landing" | "checklist" | "gated" | "complete"
  >("landing");
  const [answers, setAnswers] = useState<Record<number, AnswerValue>>({});
  const [currentCategory, setCurrentCategory] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Lead form
  const [leadForm, setLeadForm] = useState({
    name: "",
    email: "",
    company: "",
    role: "",
    customRole: "",
    vertical: "",
    customVertical: "",
    agentCount: "",
    orgSize: "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Results
  const [score, setScore] = useState(0);
  const [band, setBand] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");

  useEffect(() => {
    document.title = META_TITLE;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", META_DESC);
    trackEvent("page_view", { asset_key: "silo-audit-checklist" });
  }, []);

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === 20;

  const calculateScore = () => {
    // Max: 20 questions × 2 pts = 40. Normalize to 0–10.
    const raw = Object.values(answers).reduce((sum, v) => {
      const opt = ANSWER_OPTIONS.find((o) => o.value === v);
      return sum + (opt?.points ?? 0);
    }, 0);
    return Math.round((raw / 40) * 100) / 10;
  };

  const getRawCategoryScore = (category: string) => {
    const catItems = CHECKLIST_ITEMS.filter((i) => i.category === category);
    return catItems.reduce((sum, item) => {
      const ans = answers[item.id];
      const opt = ANSWER_OPTIONS.find((o) => o.value === ans);
      return sum + (opt?.points ?? 0);
    }, 0);
  };

  const getCategoryScore = (category: string) => {
    // Max per category: 5 questions × 2 pts = 10. Normalize to 0–10.
    const raw = getRawCategoryScore(category);
    return Math.round((raw / 10) * 100) / 10;
  };

  const getMaturityLevel = (score: number, maxScore: number) => {
    const pct = score / maxScore;
    if (pct >= 0.8) return "high";
    if (pct >= 0.4) return "medium";
    return "low";
  };

  const getBand = (s: number) => {
    // s is 0–10 normalized
    if (s < 4) return "High Risk";
    if (s < 8) return "Moderate Risk";
    return "Low Risk";
  };

  const handleStartChecklist = () => {
    setPhase("checklist");
    trackEvent("checklist_started");
    setTimeout(
      () => checklistRef.current?.scrollIntoView({ behavior: "smooth" }),
      100,
    );
  };

  const handleSeeResults = () => {
    const s = calculateScore();
    const b = getBand(s);
    setScore(s);
    setBand(b);
    setPhase("gated");
    trackEvent("checklist_completed", { score: s, band: b });
    setTimeout(
      () => formRef.current?.scrollIntoView({ behavior: "smooth" }),
      100,
    );
  };

  const handleSubmitLead = async () => {
    if (honeypot.trim()) {
      // Ignore autofill noise on the hidden field to avoid blocking real users.
      setHoneypot("");
    }
    if (!leadForm.name || !leadForm.email) {
      toast({
        title: "Required fields",
        description: "Please enter your name and email.",
        variant: "destructive",
      });
      return;
    }

    const trimmedName = leadForm.name.trim();
    const normalizedEmail = leadForm.email.toLowerCase().trim();
    const company = leadForm.company.trim() || null;

    setSubmitting(true);
    try {
      const verticalValue =
        leadForm.vertical === "Other"
          ? leadForm.customVertical
          : leadForm.vertical;
      const roleValue =
        leadForm.role === "Other" ? leadForm.customRole : leadForm.role;
      const utm = getUtmParams();

      const leadRecord: LeadInsert = {
        name: trimmedName,
        email: normalizedEmail,
        company,
        role: roleValue,
        vertical: verticalValue,
      };

      const { data: leadData, error: leadError } = await supabase
        .from("leads")
        .upsert(leadRecord, { onConflict: "email" })
        .select("id")
        .single();

      if (leadError) throw leadError;
      const leadId = leadData.id;

      const answersArray = CHECKLIST_ITEMS.map((item) => ({
        id: item.id,
        category: item.category,
        question: item.question,
        answer: answers[item.id] || "no",
        score:
          ANSWER_OPTIONS.find((o) => o.value === (answers[item.id] || "no"))
            ?.points ?? 0,
      }));

      const categoryScores = CATEGORIES.map((cat) => {
        const rawCat = getRawCategoryScore(cat);
        const normCat = getCategoryScore(cat);
        return {
          category: cat,
          raw_score: rawCat,
          score: normCat,
          maturity: getMaturityLevel(rawCat, 10),
          band: getBand(normCat),
        };
      });

      const overallRaw = Object.values(answers).reduce((sum, v) => {
        const opt = ANSWER_OPTIONS.find((o) => o.value === v);
        return sum + (opt?.points ?? 0);
      }, 0);
      const overallMaturity = getMaturityLevel(overallRaw, 40);

      const auditRun: AuditRunInsert = {
        lead_id: leadId,
        asset_key: ASSET_KEY,
        answers_json: answersArray,
        score,
        band,
        agent_count: leadForm.agentCount || null,
        org_size: leadForm.orgSize || null,
        utm_source: utm.utm_source,
        utm_medium: utm.utm_medium,
        utm_campaign: utm.utm_campaign,
      };

      await supabase.from("audit_runs").insert(auditRun);

      await trackEvent(
        "lead_submit",
        {
          asset_key: ASSET_KEY,
          score,
          band,
          agent_count: leadForm.agentCount || null,
          org_size: leadForm.orgSize || null,
          utm_source: utm.utm_source,
          utm_medium: utm.utm_medium,
          utm_campaign: utm.utm_campaign,
        },
        leadId,
      );

      const { data, error } = await supabase.functions.invoke(
        "generate-audit-pdf",
        {
          body: {
            lead_id: leadId,
            name: trimmedName,
            email: normalizedEmail,
            company,
            answers: answersArray,
            score,
            band,
            category_scores: categoryScores,
            overall_maturity: overallMaturity,
            overall_raw: overallRaw,
          },
        },
      );

      if (error) throw new Error(error.message);

      const pdfUrl = data?.pdf_url;
      const filePath = data?.file_path;

      if (!pdfUrl || !filePath) {
        throw new Error("PDF generation returned an incomplete response");
      }

      const downloadRecord: DownloadInsert = {
        lead_id: leadId,
        asset_key: ASSET_KEY,
        file_path: filePath,
        downloaded_at: new Date().toISOString(),
      };

      await supabase.from("downloads").insert(downloadRecord);

      queueResourceEmail({
        assetKey: ASSET_KEY,
        leadId,
        name: trimmedName,
        email: normalizedEmail,
        company,
        filePath,
      });

      setPdfUrl(pdfUrl);
      setPhase("complete");
      await trackEvent(
        "download_start",
        { asset_key: ASSET_KEY, file_path: filePath },
        leadId,
      );

      const pdfResponse = await fetch(pdfUrl);
      if (!pdfResponse.ok) throw new Error("PDF download failed");
      const pdfBlob = await pdfResponse.blob();
      const downloadUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "AI-Agent-Silo-Audit-Checklist.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      toast({
        title: "Your audit report is ready!",
        description: "Your PDF download should start automatically.",
      });
    } catch (err: unknown) {
      console.error(err);
      toast({
        title: "Something went wrong",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const catItems = CHECKLIST_ITEMS.filter(
    (i) => i.category === CATEGORIES[currentCategory],
  );

  const selectStyle =
    "w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 appearance-none cursor-pointer";

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* ─── HERO, Dark immersive with visible image ─── */}
      <section className="relative overflow-hidden pt-28 pb-4 md:pt-36">
        {/* Full-bleed background image with strong overlays for text legibility */}
        

        {/* Animated floating orbs */}
        
        

        <div className="relative z-10 mx-auto max-w-7xl px-6 py-32 grid lg:grid-cols-5 gap-12 items-center w-full">
          <div className="lg:col-span-3">
            <span
              className="inline-flex items-center gap-2 mb-6 rounded-chip border border-border bg-secondary px-4 py-2 text-xs font-semibold text-muted-foreground"
            >
              <Bot className="h-3.5 w-3.5" />
              Free AI Readiness Assessment
            </span>
            <h1
              className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-semibold font-heading text-foreground mb-6"
            >
              Are your AI agents{" "}
              <span className="text-teal">
                building new silos?
              </span>
            </h1>
            <p
              className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed"
            >
              Most organisations deploying AI automation are unknowingly
              recreating the same interoperability problems they had with
              traditional software. This 10-minute assessment reveals exactly
              where.
            </p>
            <div
              className="flex flex-col sm:flex-row gap-4"
            >
              <Button
                size="lg"
                onClick={handleStartChecklist}
                className="rounded-control"
              >
                Start the assessment
                <ArrowRight className="ml-2 h-5 w-5 transition-transform" />
              </Button>
              <span className="text-sm text-muted-foreground self-center">
                ~10 minutes · No technical knowledge required
              </span>
            </div>
          </div>

          {/* Stats card - glassmorphism on dark */}
          <div
            className="lg:col-span-2"
          >
            <div className="rounded-card p-6 border border-border bg-secondary">
              <div className="text-xs font-semibold text-muted-foreground mb-5">
                Why this matters
              </div>
              <div className="space-y-4">
                {[
                  {
                    stat: "52%",
                    label:
                      "of digital initiatives fail to meet their business outcome targets",
                    source: "Gartner, 2024",
                  },
                  {
                    stat: "74%",
                    label:
                      "of companies struggle to achieve and scale value from AI",
                    source: "BCG, 2024",
                  },
                  {
                    stat: "95%",
                    label:
                      "of organisations report zero return from their generative AI investment",
                    source: "MIT NANDA, 2025",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-card border border-border bg-secondary"
                  >
                    <p className="text-2xl font-semibold font-heading text-teal">
                      {item.stat}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {item.label}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 italic">
                     {item.source}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <PagePicture src={siloHero} alt="" />
      </section>

      {/* ─── WHAT YOU'LL GET ─── */}
      <section className="py-12 md:py-20 px-6 bg-stone">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-semibold font-heading text-foreground mb-10 text-center">
            What you'll uncover
          </h2>
          <div className="grid sm:grid-cols-2 gap-5">
            {[
              {
                icon: Bot,
                text: "Whether your AI agents are working together, or duplicating effort across isolated teams",
              },
              {
                icon: BarChart3,
                text: "A clear 0–10 score you can share with leadership to quantify AI silo risk",
              },
              {
                icon: AlertTriangle,
                text: "The specific gaps creating fragmentation, vendor lock-in, and governance blind spots",
              },
              {
                icon: DollarSign,
                text: "Visibility into whether your AI investments are creating leverage, or just overhead",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="flex gap-4 p-5 rounded-card border border-border bg-card"
              >
                <item.icon className="h-6 w-6 flex-shrink-0 mt-0.5 text-teal" />
                <p className="text-sm text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      {phase === "landing" && (
        <section className="py-12 md:py-20 px-6">
          <div className="mx-auto max-w-4xl">
            <h2 className="text-3xl font-semibold font-heading text-foreground mb-10 text-center">
              How it works
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  step: "01",
                  icon: ClipboardCheck,
                  title: "Answer 20 questions",
                  desc: "Simple Yes / Partially / No responses covering four critical areas of AI agent deployment.",
                },
                {
                  step: "02",
                  icon: BarChart3,
                  title: "See your score instantly",
                  desc: "Get a 0–10 readiness score with a category-by-category breakdown of your AI silo risk.",
                },
                {
                  step: "03",
                  icon: Download,
                  title: "Download your report",
                  desc: "Receive a personalised PDF with prioritised recommendations tailored to your specific gaps.",
                },
              ].map((s, i) => (
                <div
                  key={i}
                  className="relative p-6 rounded-card border border-border bg-card"
                >
                  <span className="text-5xl font-semibold font-heading absolute top-4 right-4 text-teal">
                    {s.step}
                  </span>
                  <s.icon className="h-8 w-8 text-teal mb-3" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {s.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── AUDIT PREVIEW ─── */}
      {phase === "landing" && (
        <section className="py-12 md:py-20 px-6 bg-stone">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-semibold font-heading text-foreground mb-8 text-center">
              Preview the 20-point assessment
            </h2>
            <div className="rounded-card border border-border overflow-hidden bg-card">
              {CHECKLIST_ITEMS.slice(0, 6).map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 px-6 py-4 border-b border-border"
                >
                  <span className="text-xs font-mono w-6 text-teal">
                    {String(item.id).padStart(2, "0")}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {item.question}
                  </span>
                </div>
              ))}
              <div className="relative">
                <div className="pointer-events-none select-none">
                  {CHECKLIST_ITEMS.slice(6, 10).map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-4 px-6 py-4 border-b border-border"
                    >
                      <span className="text-xs font-mono w-6 text-teal">
                        {String(item.id).padStart(2, "0")}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {item.question}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="absolute inset-0 flex items-center justify-center bg-background">
                  <Button
                    onClick={handleStartChecklist}
                    className="rounded-control"
                  >
                    <Lock className="mr-2 h-4 w-4" />
                    Start the full assessment
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── INTERACTIVE CHECKLIST ─── */}
      <>
        {(phase === "checklist" || phase === "gated") && (
          <section
            ref={checklistRef}
            className="py-12 md:py-20 px-6"
          >
            <div className="mx-auto max-w-3xl">
              <h2 className="text-3xl font-semibold font-heading text-foreground mb-3 text-center">
                AI Agent Silo Assessment
              </h2>
              <p className="text-center text-sm text-muted-foreground mb-8">
                For each statement, select{" "}
                <strong className="text-foreground">Yes</strong>,{" "}
                <strong className="text-foreground">Partially</strong>, or{" "}
                <strong className="text-foreground">No</strong>
              </p>

              {/* Progress */}
              <div className="mb-8">
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>{answeredCount} of 20 answered</span>
                  <span>{Math.round((answeredCount / 20) * 100)}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden bg-muted">
                  <div
                    className="h-full rounded-full bg-teal"
                  />
                </div>
              </div>

              {/* Category tabs */}
              <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
                {CATEGORIES.map((cat, i) => {
                  const Icon = CATEGORY_ICONS[cat];
                  const catAnswered = CHECKLIST_ITEMS.filter(
                    (item) => item.category === cat && answers[item.id],
                  ).length;
                  const catTotal = CHECKLIST_ITEMS.filter(
                    (item) => item.category === cat,
                  ).length;
                  return (
                    <button
                      key={cat}
                      onClick={() => setCurrentCategory(i)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-control text-xs font-semibold whitespace-nowrap transition-all border ${
                        currentCategory === i
                          ? "border-border bg-secondary text-teal"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {cat}
                      <span className="rounded-chip px-1.5 py-0.5 text-xs bg-muted text-muted-foreground">
                        {catAnswered}/{catTotal}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Questions */}
              <div className="space-y-4">
                {catItems.map((item) => (
                  <div
                    key={item.id}
                    className={`p-5 rounded-card border bg-card ${answers[item.id] ? "border-border" : "border-border"}`}
                  >
                    <p className="text-sm font-medium text-foreground mb-4">
                      <span className="font-mono mr-2 text-teal">
                        {String(item.id).padStart(2, "0")}
                      </span>
                      {item.question}
                    </p>
                    <div className="flex gap-2">
                      {ANSWER_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [item.id]: opt.value,
                            }))
                          }
                          className={`flex-1 py-2.5 rounded-control text-sm font-semibold transition-all border ${
                            answers[item.id] === opt.value
                              ? opt.value === "yes"
                                ? "border-border bg-secondary text-teal"
                                : opt.value === "partially"
                                  ? "border-border bg-secondary text-teal"
                                  : "border-destructive/50 bg-destructive/10 text-destructive"
                              : "border-border bg-background text-muted-foreground hover:text-foreground hover:border-border"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Navigation */}
              <div className="flex justify-between mt-8">
                <Button
                  variant="outline"
                  onClick={() =>
                    setCurrentCategory(Math.max(0, currentCategory - 1))
                  }
                  disabled={currentCategory === 0}
                >
                  Previous
                </Button>
                {currentCategory < 3 ? (
                  <Button
                    onClick={() => setCurrentCategory(currentCategory + 1)}
                   
                  >
                    Next: {CATEGORIES[currentCategory + 1]}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleSeeResults}
                    disabled={!allAnswered}
                    className={
                      allAnswered
                        ? ""
                        : ""
                    }
                  >
                    See my results
                  </Button>
                )}
              </div>
            </div>
          </section>
        )}
      </>

      {/* ─── RESULTS + GATE ─── */}
      <>
        {phase === "gated" && (
          <section
            ref={formRef}
            className="py-12 md:py-20 px-6"
          >
            <div className="mx-auto max-w-2xl">
              {/* Score preview */}
              <div className="rounded-card p-8 mb-10 text-center border border-border bg-card">
                <p className="text-sm font-semibold text-muted-foreground mb-2">
                  Your AI Agent Silo Score
                </p>
                <p
                  className="text-6xl font-semibold font-heading mb-2"
                  style={{
                    color:
                      score < 4
                        ? "hsl(var(--destructive))"
                        : score < 8
                          ? "hsl(var(--cyan))"
                          : "hsl(var(--teal))",
                  }}
                >
                  {score}
                  <span className="text-2xl text-muted-foreground">/10</span>
                </p>
                <span
                  className={`inline-block px-4 py-1.5 rounded-chip text-sm font-semibold ${
                    score < 4
                      ? "bg-destructive/10 text-destructive"
                      : score < 8
                        ? "bg-secondary text-teal"
                        : "bg-secondary text-teal"
                  }`}
                >
                  {band}
                </span>
              </div>

              {/* Lead form */}
              <div className="rounded-card p-8 border border-border bg-card">
                <h3 className="text-xl font-semibold font-heading text-foreground mb-2 text-center">
                  Get your personalised audit report
                </h3>
                <p className="text-sm text-center text-muted-foreground mb-6">
                  Enter your details to download a branded PDF with your full
                  results, category breakdown, and tailored action plan.
                </p>

                {/* Honeypot */}
                <div className="hidden" aria-hidden="true">
                  <input
                    name="cc_hp"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="new-password"
                    aria-hidden="true"
                  />
                </div>

                <div className="grid gap-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">
                        Name *
                      </Label>
                      <Input
                        value={leadForm.name}
                        onChange={(e) =>
                          setLeadForm((p) => ({ ...p, name: e.target.value }))
                        }
                        placeholder="Your name"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">
                        Email *
                      </Label>
                      <Input
                        type="email"
                        value={leadForm.email}
                        onChange={(e) =>
                          setLeadForm((p) => ({ ...p, email: e.target.value }))
                        }
                        placeholder="work@company.com"
                      />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">
                        Company
                      </Label>
                      <Input
                        value={leadForm.company}
                        onChange={(e) =>
                          setLeadForm((p) => ({
                            ...p,
                            company: e.target.value,
                          }))
                        }
                        placeholder="Company name"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">
                        Role
                      </Label>
                      <select
                        value={leadForm.role}
                        onChange={(e) =>
                          setLeadForm((p) => ({ ...p, role: e.target.value }))
                        }
                        className={selectStyle}
                      >
                        <option value="">Select your role</option>
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                      {leadForm.role === "Other" && (
                        <Input
                          value={leadForm.customRole}
                          onChange={(e) =>
                            setLeadForm((p) => ({
                              ...p,
                              customRole: e.target.value,
                            }))
                          }
                          placeholder="Please specify your role"
                          className="mt-2"
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground mb-1.5 block">
                      Industry / Vertical
                    </Label>
                    <select
                      value={leadForm.vertical}
                      onChange={(e) =>
                        setLeadForm((p) => ({ ...p, vertical: e.target.value }))
                      }
                      className={selectStyle}
                    >
                      <option value="">Select your industry</option>
                      {VERTICAL_OPTIONS.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                    {leadForm.vertical === "Other" && (
                      <Input
                        value={leadForm.customVertical}
                        onChange={(e) =>
                          setLeadForm((p) => ({
                            ...p,
                            customVertical: e.target.value,
                          }))
                        }
                        placeholder="Please specify your industry"
                        className="mt-2"
                      />
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">
                        Active AI agents
                      </Label>
                      <select
                        value={leadForm.agentCount}
                        onChange={(e) =>
                          setLeadForm((p) => ({
                            ...p,
                            agentCount: e.target.value,
                          }))
                        }
                        className={selectStyle}
                      >
                        <option value="">Select range</option>
                        {AGENT_COUNT_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground mb-1.5 block">
                        Team size
                      </Label>
                      <select
                        value={leadForm.orgSize}
                        onChange={(e) =>
                          setLeadForm((p) => ({
                            ...p,
                            orgSize: e.target.value,
                          }))
                        }
                        className={selectStyle}
                      >
                        <option value="">Select size</option>
                        {ORG_SIZE_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <Button
                    onClick={handleSubmitLead}
                    disabled={submitting}
                    className="w-full mt-2 rounded-control"
                  >
                    {submitting
                      ? "Generating your report…"
                      : "Download my audit report"}
                    <Download className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}
      </>

      {/* ─── COMPLETE / THANK YOU ─── */}
      <>
        {phase === "complete" && (
          <section
            className="py-12 md:py-20 px-6"
          >
            <div className="mx-auto max-w-2xl text-center">
              <div className="rounded-card p-10 border border-border bg-card">
                <CheckCircle2 className="h-16 w-16 mx-auto mb-4 text-teal" />
                <h2 className="text-3xl font-semibold font-heading text-foreground mb-3">
                  Your report is ready!
                </h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Score:{" "}
                  <strong
                    className={
                      score < 4
                        ? "text-destructive"
                        : score < 8
                          ? "text-teal"
                          : "text-teal"
                    }
                  >
                    {score}/10, {band}
                  </strong>
                </p>

                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("download_complete", {
                      asset_key: "silo-audit-checklist",
                    })
                  }
                >
                  <Button className="rounded-control mb-6">
                    <Download className="mr-2 h-5 w-5" />
                    Download PDF
                  </Button>
                </a>

                <div className="mt-8 text-left space-y-3">
                  <h4 className="text-sm font-semibold text-teal">
                    What to do next:
                  </h4>
                  {[
                    "Review your category scores, focus on the lowest-scoring area first.",
                    "Share the PDF with your leadership team, use it to quantify AI silo risk across the organisation.",
                    "Use your score to prioritise one operating-layer workflow and deploy it with deterministic execution.",
                  ].map((text, i) => (
                    <div key={i} className="flex gap-3 items-start">
                      <span className="flex-shrink-0 w-6 h-6 rounded-control flex items-center justify-center text-xs font-semibold bg-secondary text-teal">
                        {i + 1}
                      </span>
                      <p className="text-sm text-muted-foreground">{text}</p>
                    </div>
                  ))}
                </div>

                <a
                  href={CHASE_AGENTS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("explore_chase_agents_click", {
                      asset_key: "silo-audit-checklist",
                    })
                  }
                >
                  <Button className="mt-8 rounded-control">
                    Explore Chase Agents
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </a>

                <a
                  href={BOOK_PATH}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent("book_call_click", {
                      asset_key: "silo-audit-checklist",
                    })
                  }
                >
                  <Button
                    variant="outline"
                    className="mt-3 rounded-control"
                  >
                    Book a scoping call
                  </Button>
                </a>
              </div>
            </div>
          </section>
        )}
      </>

      {/* ─── PROOF ─── */}
      {phase === "landing" && (
        <section className="py-10 md:py-16 px-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs text-muted-foreground mb-6">
              Trusted by operations teams at
            </p>
            <div className="flex items-center justify-center gap-10 mb-8 opacity-50">
              <span className="text-lg font-semibold font-heading text-foreground">
                CCID
              </span>
              <span className="text-lg font-semibold font-heading text-foreground">
                Heineken
              </span>
            </div>
            <div className="inline-block px-6 py-3 rounded-card border border-border bg-card">
              <p className="text-sm font-medium text-muted-foreground italic">
                "Errors down. Turnaround time down. Visibility up."
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ─── FAQ ─── */}
      <section className="py-12 md:py-20 px-6 bg-stone">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-3xl font-semibold font-heading text-foreground mb-10 text-center">
            Frequently asked questions
          </h2>
          <div className="space-y-3">
            {FAQ_ITEMS.map((faq, i) => (
              <div
                key={i}
                className="rounded-card border border-border overflow-hidden bg-card"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left"
                >
                  <span className="text-sm font-semibold text-foreground">
                    {faq.q}
                  </span>
                  {openFaq === i ? (
                    <ChevronUp className="h-4 w-4 flex-shrink-0 text-teal" />
                  ) : (
                    <ChevronDown className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                  )}
                </button>
                <>
                  {openFaq === i && (
                    <div
                      className="overflow-hidden"
                    >
                      <p className="px-6 pb-4 text-sm text-muted-foreground">
                        {faq.a}
                      </p>
                    </div>
                  )}
                </>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FINAL CTA ─── */}
      <section className="py-12 md:py-20 px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold font-heading text-foreground mb-4">
            Ready to move from siloed pilots to a connected{" "}
            <span className="text-teal">operating layer?</span>
          </h2>
          <p className="text-sm text-muted-foreground mb-8">
            Start with Chase Agents to see deterministic automation patterns,
            then book a scoping call when you want workflow-level guidance.
          </p>
          <a href={CHASE_AGENTS_URL} target="_blank" rel="noopener noreferrer">
            <Button
              size="lg"
              className="rounded-control"
            >
              Explore Chase Agents
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </a>
          <a
            href={BOOK_PATH}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackEvent("book_call_click", {
                asset_key: "silo-audit-checklist",
              })
            }
          >
            <Button
              size="lg"
              variant="outline"
              className="mt-3 rounded-control"
            >
              Book a scoping call
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default SiloAuditChecklist;
