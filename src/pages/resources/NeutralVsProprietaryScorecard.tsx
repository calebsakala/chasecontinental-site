/*
  LM10, Neutral vs Proprietary Scorecard
  Slug: /resources/neutral-vs-proprietary-scorecard
  Palette: Slate #2F4F4F + Aqua #00FFFF + Gold #FFD700
*/

import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Download,
  Loader2,
  CheckCircle2,
  ChevronDown,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Unlock,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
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
import type { Database, Json } from "@/integrations/supabase/types";
import { queueResourceEmail } from "@/lib/resourceEmail";
import { toast } from "sonner";

import heroImage from "@/assets/scorecard-hero.jpg";

const CHASE_AGENTS_URL = "https://chaseagents.com";
const BOOK_SCOPING_CALL_URL = "https://calendar.app.google/8oZYnnuHcaiH64Ky8";
const ASSET_KEY = "neutral-vs-proprietary-scorecard";

type CcEventInsert = Database["public"]["Tables"]["cc_events"]["Insert"];
type CcLeadInsert = Database["public"]["Tables"]["cc_leads"]["Insert"];
type CcScorecardRunInsert =
  Database["public"]["Tables"]["cc_scorecard_runs"]["Insert"];
type AuditRunInsert = Database["public"]["Tables"]["audit_runs"]["Insert"];
type EventInsert = Database["public"]["Tables"]["events"]["Insert"];
type DownloadInsert = Database["public"]["Tables"]["downloads"]["Insert"];

/* ── Types ── */
type Phase = "hero" | "scorecard" | "lead-gate" | "results";

interface Question {
  id: number;
  category: string;
  question: string;
  examples: { proprietary: string; neutral: string };
}

/* ── Questions ── */
const questions: Question[] = [
  {
    id: 1,
    category: "Cloud Infrastructure",
    question:
      "Do you rely on vendor-specific platforms or neutral, portable options?",
    examples: {
      proprietary: "AWS Lambda, Azure Functions",
      neutral: "Kubernetes on any cloud",
    },
  },
  {
    id: 2,
    category: "Database",
    question: "Is your database proprietary or neutral/open?",
    examples: {
      proprietary: "Oracle, AWS DynamoDB",
      neutral: "PostgreSQL, MySQL",
    },
  },
  {
    id: 3,
    category: "API Management",
    question: "Do your APIs use proprietary gateways or open standards?",
    examples: {
      proprietary: "Vendor-locked SDKs",
      neutral: "RESTful with OpenAPI",
    },
  },
  {
    id: 4,
    category: "Authentication",
    question: "Do you use vendor-specific auth or neutral protocols?",
    examples: { proprietary: "AWS Cognito", neutral: "OAuth2, OpenID Connect" },
  },
  {
    id: 5,
    category: "Data Formats",
    question: "Are data formats proprietary or neutral?",
    examples: {
      proprietary: "Vendor-specific binaries",
      neutral: "JSON, CSV, XML",
    },
  },
  {
    id: 6,
    category: "Software Licenses",
    question: "Is your core software proprietary or open source?",
    examples: { proprietary: "Microsoft licensed", neutral: "Apache-licensed" },
  },
  {
    id: 7,
    category: "Integration Tools",
    question:
      "Do integrations depend on proprietary middleware or neutral tools?",
    examples: { proprietary: "Vendor ESBs", neutral: "Apache Kafka" },
  },
  {
    id: 8,
    category: "Monitoring & Logging",
    question: "Use proprietary monitoring tools or neutral alternatives?",
    examples: {
      proprietary: "New Relic, Datadog (locked)",
      neutral: "Prometheus, ELK Stack",
    },
  },
  {
    id: 9,
    category: "CI/CD Pipelines",
    question: "Are pipelines vendor-locked or neutral?",
    examples: {
      proprietary: "GitHub Actions exclusively",
      neutral: "Jenkins, GitLab CI",
    },
  },
  {
    id: 10,
    category: "AI/ML Components",
    question: "Rely on proprietary models or neutral/open options?",
    examples: {
      proprietary: "Google Vertex AI",
      neutral: "Hugging Face models",
    },
  },
];

const answerOptions = [
  { value: 1, label: "Neutral", desc: "Open, portable, vendor-agnostic" },
  { value: 2, label: "Mixed", desc: "Some vendor dependency" },
  { value: 3, label: "Proprietary", desc: "Vendor-locked, hard to migrate" },
];

/* ── Role / Industry options ── */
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

const stackSizeOptions = [
  "1-5 core systems",
  "6-10 core systems",
  "11-20 core systems",
  "20+ core systems",
];

const migrationTimelineOptions = [
  "0-3 months",
  "3-6 months",
  "6-12 months",
  "12+ months",
  "Not sure yet",
];

/* ── Band config ── */
const bandConfig = {
  low: {
    label: "Low Risk",
    range: "10–15",
    headline: "Minimal Lock-in Risk",
    subtitle: "Your stack is flexible and future-proof.",
    color: "hsl(142,70%,45%)",
    bgColor: "hsl(142,70%,45%)",
    icon: ShieldCheck,
    analysis: [
      "Your choices favour neutral tools, which keeps switching costs low and your options open.",
      "Easier scaling, lower total cost of ownership, and more freedom to adopt new tools.",
      "You are well positioned to move with the market rather than a single vendor's roadmap.",
    ],
    recommendations: [
      {
        title: "Maintain Neutrality",
        detail:
          "Audit annually for open standards compliance. Review APIs for OpenAPI spec, ensure data portability with JSON/CSV exports.",
      },
      {
        title: "Enhance with Open AI",
        detail:
          "Integrate open AI models from Hugging Face to boost automation without lock-in, often at lower cost than proprietary alternatives.",
      },
      {
        title: "Scale with Multi-Cloud",
        detail:
          "Explore Kubernetes for redundancy across providers to reduce single-vendor risk.",
      },
    ],
    cta: "Book a scoping call",
  },
  medium: {
    label: "Medium Risk",
    range: "16–22",
    headline: "Moderate Lock-in Risk",
    subtitle: "Balance needed to avoid escalation.",
    color: "hsl(45,90%,50%)",
    bgColor: "hsl(45,90%,50%)",
    icon: ShieldAlert,
    analysis: [
      "A mixed stack exposes you to partial lock-in, which can make a future migration slower and more expensive.",
      "You are more exposed to vendor price increases and roadmap changes.",
      "A phased approach is usually safer and cheaper than a full rip-and-replace.",
    ],
    recommendations: [
      {
        title: "Prioritize Database Migration",
        detail:
          "Consider PostgreSQL to cut licence costs. Export via pg_dump, refactor queries for compatibility.",
      },
      {
        title: "Adopt Modular Architecture",
        detail:
          "Containerize workloads with Docker to enable vendor swaps without downtime. Test in staging environments.",
      },
      {
        title: "Review Vendor Contracts",
        detail:
          "Negotiate exit clauses and audit your contracts so leaving is not prohibitively expensive.",
      },
    ],
    cta: "Book a scoping call",
  },
  high: {
    label: "High Risk",
    range: "23–30",
    headline: "Severe Lock-in Risk",
    subtitle: "Urgent action required.",
    color: "hsl(0,75%,55%)",
    bgColor: "hsl(0,75%,55%)",
    icon: Shield,
    analysis: [
      "Heavy proprietary reliance raises exit barriers, so a future migration can cost far more than the original build.",
      "Innovation can stall, with high dependency on vendor roadmaps and exposure to their pricing and outages.",
      "Total cost of ownership tends to be higher over the long term, and you carry more concentration risk.",
    ],
    recommendations: [
      {
        title: "Immediate Dependency Audit",
        detail:
          "Map all vendor dependencies using tools like Dependency Cruiser. Assess contracts for exit penalties.",
      },
      {
        title: "Shift to Open Alternatives",
        detail:
          "Replace proprietary AI with TensorFlow or Hugging Face to reduce ML costs and lock-in.",
      },
      {
        title: "Implement Data Portability",
        detail:
          "Adopt open data standards now (JSON, Parquet) so you can move later without a costly re-platform.",
      },
    ],
    cta: "Book a scoping call",
  },
};

/* ── Event tracking ── */
const trackEvent = async (
  eventType: string,
  runId?: string,
  leadId?: string,
  payload?: Json,
) => {
  try {
    const eventRecord: CcEventInsert = {
      event_type: eventType,
      run_id: runId || null,
      lead_id: leadId || null,
      event_payload: payload || {},
    };

    await supabase.from("cc_events").insert([
      {
        ...eventRecord,
      },
    ]);
  } catch (_) {
    /* silent */
  }
};

const NeutralVsProprietaryScorecard = () => {
  const [phase, setPhase] = useState<Phase>("hero");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [leadForm, setLeadForm] = useState({
    name: "",
    email: "",
    company: "",
    role: "",
    stackSize: "",
    migrationTimeline: "",
    stackDesc: "",
  });
  const [runId, setRunId] = useState<string | null>(null);
  const [leadId, setLeadId] = useState<string | null>(null);
  const [sharedLeadId, setSharedLeadId] = useState<string | null>(null);

  const score = Object.values(answers).reduce((a, b) => a + b, 0);
  const band = score <= 15 ? "low" : score <= 22 ? "medium" : "high";
  const config = bandConfig[band];
  const progress = (Object.keys(answers).length / questions.length) * 100;
  const allAnswered = Object.keys(answers).length === questions.length;

  useEffect(() => {
    trackEvent("page_view", undefined, undefined, { page: "scorecard" });
  }, []);

  const startScorecard = () => {
    trackEvent("scorecard_start");
    setPhase("scorecard");
  };

  const selectAnswer = (qId: number, value: number) => {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
    // Auto-advance
    if (currentQ < questions.length - 1) {
      setTimeout(() => setCurrentQ(currentQ + 1), 300);
    }
  };

  const handleComplete = () => {
    if (!allAnswered) {
      toast.error("Please answer all 10 questions.");
      return;
    }
    setShowLeadModal(true);
  };

  const handleLeadSubmit = async () => {
    if (!leadForm.name.trim() || !leadForm.email.trim() || !leadForm.role) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      const trimmedName = leadForm.name.trim();
      const normalizedEmail = leadForm.email.toLowerCase().trim();
      const company = leadForm.company.trim() || null;

      // Insert lead
      const { data: existingLead } = await supabase
        .from("cc_leads")
        .select("id")
        .eq("email", normalizedEmail)
        .maybeSingle();

      let lid = existingLead?.id;
      if (!lid) {
        const ccLead: CcLeadInsert = {
          name: trimmedName,
          email: normalizedEmail,
          company,
          role: leadForm.role,
          stack_size: leadForm.stackSize || null,
          migration_timeline: leadForm.migrationTimeline || null,
          stack_desc: leadForm.stackDesc.trim() || null,
        };

        const { data: newLead, error: le } = await supabase
          .from("cc_leads")
          .insert([ccLead])
          .select("id")
          .single();
        if (le) throw le;
        lid = newLead.id;
      }
      setLeadId(lid);

      // Also global leads
      const { data: mainLead, error: mainLeadError } = await supabase
        .from("leads")
        .upsert(
          [
            {
              name: trimmedName,
              email: normalizedEmail,
              company,
              role: leadForm.role,
            },
          ],
          { onConflict: "email" },
        )
        .select("id")
        .single();
      if (mainLeadError) throw mainLeadError;
      setSharedLeadId(mainLead.id);

      // Insert scorecard run
      const answersArr = questions.map((q) => answers[q.id] || 2);
      const chaseAgentsFitScore = Math.round((score / 30) * 100);
      const ccRun: CcScorecardRunInsert = {
        lead_id: lid,
        answers_json: answersArr,
        score,
        band,
        chase_agents_fit_score: chaseAgentsFitScore,
      };

      const { data: run, error: re } = await supabase
        .from("cc_scorecard_runs")
        .insert([ccRun])
        .select("id")
        .single();
      if (re) throw re;
      setRunId(run.id);

      const auditRun: AuditRunInsert = {
        lead_id: mainLead.id,
        asset_key: ASSET_KEY,
        answers_json: answersArr,
        score,
        band,
      };

      await supabase.from("audit_runs").insert(auditRun);

      const leadSubmitEvent: EventInsert = {
        event_name: "lead_submit",
        lead_id: mainLead.id,
        event_payload: {
          asset: ASSET_KEY,
          score,
          band,
          chase_agents_fit_score: chaseAgentsFitScore,
        },
      };

      await supabase
        .from("events")
        .insert([leadSubmitEvent], { ignoreDuplicates: true });

      await trackEvent("scorecard_complete", run.id, lid, { score, band });

      setShowLeadModal(false);
      setPhase("results");
      toast.success("Your results are ready!");
    } catch (err: unknown) {
      console.error(err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    setPdfLoading(true);
    try {
      if (!sharedLeadId) {
        throw new Error(
          "Please complete the scorecard before downloading the report.",
        );
      }

      const trimmedName = leadForm.name.trim();
      const normalizedEmail = leadForm.email.toLowerCase().trim();
      const company = leadForm.company.trim() || null;
      const answersArr = questions.map((q) => answers[q.id] || 2);
      const res = await supabase.functions.invoke("generate-scorecard-pdf", {
        body: {
          lead_id: sharedLeadId,
          name: trimmedName,
          email: normalizedEmail,
          company,
          score,
          band,
          answers: answersArr,
        },
      });
      if (res.error) throw res.error;

      const pdfUrl = res.data?.pdf_url;
      const filePath = res.data?.file_path;

      if (!pdfUrl || !filePath) {
        throw new Error(
          "Scorecard generation returned an incomplete response.",
        );
      }

      await trackEvent("pdf_download", runId || undefined, leadId || undefined);
      const downloadRecord: DownloadInsert = {
        lead_id: sharedLeadId,
        asset_key: ASSET_KEY,
        file_path: filePath,
        downloaded_at: new Date().toISOString(),
      };
      const downloadEvent: EventInsert = {
        event_name: "download_start",
        lead_id: sharedLeadId,
        event_payload: {
          asset: ASSET_KEY,
          score,
          band,
          file_path: filePath,
        },
      };

      await supabase.from("downloads").insert([downloadRecord]);
      await supabase.from("events").insert([downloadEvent]);

      const a = document.createElement("a");
      a.href = pdfUrl;
      a.download = "Stack-Lock-In-Audit-Report.pdf";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.click();

      queueResourceEmail({
        assetKey: ASSET_KEY,
        leadId: sharedLeadId,
        name: trimmedName,
        email: normalizedEmail,
        company,
        filePath,
      });

      toast.success("Report downloaded! Your email copy is on the way.");
    } catch (err: unknown) {
      console.error(err);
      toast.error("Failed to generate PDF. Please try again.");
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>Neutral vs Proprietary Scorecard (Free) | Chase Agents</title>
        <meta
          name="description"
          content="Score your stack in 5 minutes. See lock-in risk and the fastest path to reliable automation."
        />
      </Helmet>
      <Header />

      {/* ════════ HERO ════════ */}
      {phase === "hero" && (
        <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={heroImage}
              alt="Technology assessment dashboard"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[hsl(180,25%,15%)]/80 via-[hsl(180,25%,15%)]/60 to-background/95" />
          </div>

          <div className="absolute top-20 right-20 w-72 h-72 rounded-full bg-[hsl(180,100%,50%)]/8 blur-[100px] animate-pulse" />
          <div
            className="absolute bottom-20 left-20 w-56 h-56 rounded-full bg-[hsl(45,100%,50%)]/8 blur-[80px] animate-pulse"
            style={{ animationDelay: "1.5s" }}
          />

          <div className="relative z-10 mx-auto max-w-4xl text-center px-6 pt-24">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block mb-6 rounded-full border border-[hsl(45,100%,50%)]/40 bg-[hsl(180,25%,20%)]/60 px-5 py-2 text-xs font-bold uppercase tracking-widest text-[hsl(45,100%,60%)]"
            >
              Free Scorecard
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl sm:text-5xl md:text-6xl font-extrabold font-heading leading-tight mb-6 text-white"
            >
              Is your stack{" "}
              <span className="bg-gradient-to-r from-[hsl(180,100%,50%)] to-[hsl(45,100%,50%)] bg-clip-text text-transparent">
                locking you in?
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-8"
            >
              Score your tools in 5 minutes. Get a clear recommendation.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Button
                size="lg"
                onClick={startScorecard}
                className="bg-[hsl(180,100%,40%)] hover:bg-[hsl(45,100%,50%)] hover:text-[hsl(180,25%,15%)] text-white font-bold px-10 py-6 text-lg rounded-xl shadow-lg transition-all hover:scale-105"
              >
                Start scorecard <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <p className="text-sm text-white/50 mt-4">
                Takes about 5 minutes. No signup required to start.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
              className="mt-16"
            >
              <ChevronDown className="mx-auto h-6 w-6 text-white/30 animate-bounce" />
            </motion.div>
          </div>
        </section>
      )}

      {/* ════════ SCORECARD ════════ */}
      {phase === "scorecard" && (
        <section className="pt-28 pb-24 px-6">
          <div className="mx-auto max-w-3xl">
            {/* Progress */}
            <div className="mb-8">
              <div className="flex justify-between text-sm text-muted-foreground mb-2">
                <span>
                  Question {currentQ + 1} of {questions.length}
                </span>
                <span>{Math.round(progress)}% complete</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            {/* Question navigation dots */}
            <div className="flex gap-2 mb-8 justify-center flex-wrap">
              {questions.map((q, i) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentQ(i)}
                  className={`w-8 h-8 rounded-full text-xs font-bold transition-all ${
                    i === currentQ
                      ? "bg-[hsl(180,100%,40%)] text-white scale-110"
                      : answers[q.id]
                        ? "bg-[hsl(180,100%,40%)]/20 text-[hsl(180,100%,40%)]"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            {/* Current Question */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQ}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="border-border/50 bg-card shadow-xl">
                  <CardContent className="p-8 md:p-10">
                    <div className="mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[hsl(180,100%,40%)]">
                        {questions[currentQ].category}
                      </span>
                    </div>
                    <h3 className="text-xl md:text-2xl font-bold font-heading mb-6">
                      {questions[currentQ].question}
                    </h3>

                    <div className="space-y-3">
                      {answerOptions.map((opt) => {
                        const selected =
                          answers[questions[currentQ].id] === opt.value;
                        return (
                          <button
                            key={opt.value}
                            onClick={() =>
                              selectAnswer(questions[currentQ].id, opt.value)
                            }
                            className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                              selected
                                ? opt.value === 1
                                  ? "border-green-500 bg-green-500/10"
                                  : opt.value === 2
                                    ? "border-yellow-500 bg-yellow-500/10"
                                    : "border-red-500 bg-red-500/10"
                                : "border-border hover:border-[hsl(180,100%,40%)]/50 hover:bg-muted/50"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-semibold">{opt.label}</div>
                                <div className="text-sm text-muted-foreground">
                                  {opt.desc}
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">
                                  {opt.value === 1
                                    ? questions[currentQ].examples.neutral
                                    : opt.value === 3
                                      ? questions[currentQ].examples.proprietary
                                      : "Mix of both"}
                                </span>
                                {selected && (
                                  <CheckCircle2 className="h-5 w-5 text-[hsl(180,100%,40%)]" />
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Navigation */}
                    <div className="flex justify-between mt-8">
                      <Button
                        variant="outline"
                        onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
                        disabled={currentQ === 0}
                      >
                        Previous
                      </Button>

                      {currentQ < questions.length - 1 ? (
                        <Button
                          onClick={() => setCurrentQ(currentQ + 1)}
                          disabled={!answers[questions[currentQ].id]}
                          className="bg-[hsl(180,100%,40%)] hover:bg-[hsl(180,100%,35%)] text-white"
                        >
                          Next <ChevronRight className="ml-1 h-4 w-4" />
                        </Button>
                      ) : (
                        <Button
                          onClick={handleComplete}
                          disabled={!allAnswered}
                          className="bg-gradient-to-r from-[hsl(180,100%,40%)] to-[hsl(45,100%,45%)] text-white font-bold px-8"
                        >
                          See my results <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>

            {/* Running score */}
            {Object.keys(answers).length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-6 text-center text-sm text-muted-foreground"
              >
                Running score: <span className="font-bold">{score}</span>/30
              </motion.div>
            )}
          </div>
        </section>
      )}

      {/* ════════ RESULTS ════════ */}
      {phase === "results" && (
        <section className="pt-28 pb-24 px-6">
          <div className="mx-auto max-w-4xl">
            {/* Score Hero */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center mb-16"
            >
              <div
                className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-6"
                style={{ backgroundColor: `${config.color}20` }}
              >
                <config.icon
                  className="h-12 w-12"
                  style={{ color: config.color }}
                />
              </div>
              <h2
                className="text-4xl md:text-5xl font-extrabold font-heading mb-2"
                style={{ color: config.color }}
              >
                {config.headline}
              </h2>
              <p className="text-xl text-muted-foreground mb-4">
                {config.subtitle}
              </p>
              <div
                className="inline-block rounded-2xl px-8 py-4 mt-2"
                style={{
                  backgroundColor: `${config.color}15`,
                  border: `2px solid ${config.color}40`,
                }}
              >
                <span
                  className="text-5xl font-extrabold"
                  style={{ color: config.color }}
                >
                  {score}
                </span>
                <span className="text-2xl text-muted-foreground">/30</span>
              </div>
            </motion.div>

            {/* Analysis */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="mb-8 border-border/50 shadow-lg overflow-hidden">
                <div
                  className="px-8 py-4"
                  style={{ backgroundColor: `${config.color}15` }}
                >
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <AlertTriangle
                      className="h-5 w-5"
                      style={{ color: config.color }}
                    />
                    Analysis
                  </h3>
                </div>
                <CardContent className="p-8">
                  <ul className="space-y-3">
                    {config.analysis.map((a, i) => (
                      <li key={i} className="flex gap-3 text-muted-foreground">
                        <span style={{ color: config.color }}>•</span>
                        {a}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>

            {/* Score Breakdown */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="mb-8 border-border/50 shadow-lg">
                <CardContent className="p-8">
                  <h3 className="text-lg font-bold mb-6">Score Breakdown</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b-2 border-border">
                          <th className="text-left py-3 px-2 font-bold">
                            Category
                          </th>
                          <th className="text-left py-3 px-2 font-bold">
                            Assessment
                          </th>
                          <th className="text-center py-3 px-2 font-bold">
                            Points
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {questions.map((q) => {
                          const val = answers[q.id] || 2;
                          const label =
                            val === 1
                              ? "Neutral"
                              : val === 2
                                ? "Mixed"
                                : "Proprietary";
                          const labelColor =
                            val === 1
                              ? "text-green-600"
                              : val === 2
                                ? "text-yellow-600"
                                : "text-red-600";
                          return (
                            <tr
                              key={q.id}
                              className="border-b border-border/50"
                            >
                              <td className="py-3 px-2 font-medium">
                                {q.category}
                              </td>
                              <td
                                className={`py-3 px-2 font-semibold ${labelColor}`}
                              >
                                {label}
                              </td>
                              <td className="py-3 px-2 text-center font-bold">
                                {val}
                              </td>
                            </tr>
                          );
                        })}
                        <tr className="border-t-2 border-border">
                          <td className="py-3 px-2 font-bold" colSpan={2}>
                            Total Score
                          </td>
                          <td
                            className="py-3 px-2 text-center font-extrabold text-lg"
                            style={{ color: config.color }}
                          >
                            {score}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Recommendations */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h3 className="text-2xl font-bold font-heading mb-6">
                Recommendations
              </h3>
              <div className="space-y-4 mb-12">
                {config.recommendations.map((rec, i) => (
                  <Card
                    key={i}
                    className="border-border/50 shadow-md hover:shadow-lg transition-shadow"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white font-bold"
                          style={{ backgroundColor: config.color }}
                        >
                          {i + 1}
                        </div>
                        <div>
                          <h4 className="font-bold text-lg mb-2">
                            {rec.title}
                          </h4>
                          <p className="text-muted-foreground leading-relaxed">
                            {rec.detail}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </motion.div>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Button
                size="lg"
                onClick={handleDownloadPdf}
                disabled={pdfLoading}
                className="bg-[hsl(180,100%,40%)] hover:bg-[hsl(180,100%,35%)] text-white font-bold px-8 py-6 rounded-xl"
              >
                {pdfLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating
                    PDF…
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-5 w-5" /> Download Audit Report
                  </>
                )}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => window.open(BOOK_SCOPING_CALL_URL, "_blank")}
                className="px-8 py-6 rounded-xl font-bold"
                style={{ borderColor: config.color, color: config.color }}
              >
                {config.cta} <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </motion.div>
          </div>
        </section>
      )}

      {/* ════════ FAQ (show on hero phase) ════════ */}
      {phase === "hero" && (
        <section className="py-14 md:py-24 px-6 bg-card/50">
          <div className="mx-auto max-w-3xl">
            <div className="mb-14 rounded-2xl border border-border/60 bg-background p-6 md:p-8 text-center">
              <h2 className="text-2xl md:text-3xl font-bold font-heading mb-3">
                Need implementation support after the scorecard?
              </h2>
              <p className="text-muted-foreground mb-6">
                Explore Chase Agents first, then book a scoping call for your
                migration and rollout plan.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button onClick={() => window.open(CHASE_AGENTS_URL, "_blank")}>
                  Explore Chase Agents
                </Button>
                <Button
                  variant="outline"
                  onClick={() => window.open(BOOK_SCOPING_CALL_URL, "_blank")}
                >
                  Book a scoping call
                </Button>
              </div>
            </div>

            <h2 className="text-3xl font-bold font-heading text-center mb-12">
              How It Works
            </h2>
            <div className="grid md:grid-cols-3 gap-8 mb-16">
              {[
                {
                  step: "1",
                  title: "Answer 10 Questions",
                  desc: "Rate each component of your tech stack on a neutral-to-proprietary scale.",
                },
                {
                  step: "2",
                  title: "Get Your Score",
                  desc: "See your vendor lock-in risk band with detailed analysis and recommendations.",
                },
                {
                  step: "3",
                  title: "Download Report",
                  desc: "Get a professional PDF audit report with sourced insights and next steps.",
                },
              ].map((s) => (
                <div key={s.step} className="text-center">
                  <div className="w-12 h-12 rounded-full bg-[hsl(180,100%,40%)]/10 text-[hsl(180,100%,40%)] font-bold text-lg flex items-center justify-center mx-auto mb-4">
                    {s.step}
                  </div>
                  <h3 className="font-bold mb-2">{s.title}</h3>
                  <p className="text-sm text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>

            <h2 className="text-3xl font-bold font-heading text-center mb-8">
              FAQ
            </h2>
            <Accordion type="single" collapsible className="space-y-3">
              {[
                {
                  q: "What does this scorecard measure?",
                  a: "It assesses your tech stack's vendor lock-in risk across 10 critical categories, from cloud infrastructure to AI/ML components.",
                },
                {
                  q: "How long does it take?",
                  a: "About 5 minutes. 10 quick questions with instant results.",
                },
                {
                  q: "Is it really free?",
                  a: "Yes, completely free. No hidden costs.",
                },
                {
                  q: "What do I get?",
                  a: "A risk score, detailed analysis, tailored recommendations, and a downloadable PDF audit report.",
                },
                {
                  q: "Who is this for?",
                  a: "CTOs, engineering leaders, and anyone evaluating their tech stack's portability and vendor dependency.",
                },
              ].map((item, i) => (
                <AccordionItem
                  key={i}
                  value={`faq-${i}`}
                  className="border border-border/50 rounded-xl px-6 bg-card shadow-sm"
                >
                  <AccordionTrigger className="text-left font-semibold hover:no-underline">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      )}

      <Footer />

      {/* ════════ LEAD GATE MODAL ════════ */}
      <Dialog open={showLeadModal} onOpenChange={setShowLeadModal}>
        <DialogContent className="sm:max-w-md border-border/50 bg-card">
          <DialogHeader>
            <DialogTitle className="text-xl font-heading flex items-center gap-2">
              <Shield className="h-5 w-5 text-[hsl(180,100%,40%)]" />
              See Your Results
            </DialogTitle>
            <DialogDescription>
              Fill in your details to unlock your score and recommendations. If
              you download the audit report, we will email a copy as well.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-2">
            <div>
              <Label>Name *</Label>
              <Input
                placeholder="Your name"
                value={leadForm.name}
                onChange={(e) =>
                  setLeadForm((p) => ({ ...p, name: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>Email *</Label>
              <Input
                type="email"
                placeholder="you@company.com"
                value={leadForm.email}
                onChange={(e) =>
                  setLeadForm((p) => ({ ...p, email: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>Company</Label>
              <Input
                placeholder="Your company"
                value={leadForm.company}
                onChange={(e) =>
                  setLeadForm((p) => ({ ...p, company: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>Role *</Label>
              <Select
                value={leadForm.role}
                onValueChange={(v) => setLeadForm((p) => ({ ...p, role: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your role" />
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
            <div>
              <Label>Brief Stack Description</Label>
              <Textarea
                placeholder="e.g., AWS-heavy, PostgreSQL, React frontend..."
                value={leadForm.stackDesc}
                onChange={(e) =>
                  setLeadForm((p) => ({ ...p, stackDesc: e.target.value }))
                }
                rows={3}
              />
            </div>
            <div>
              <Label>Stack Size</Label>
              <Select
                value={leadForm.stackSize}
                onValueChange={(v) =>
                  setLeadForm((p) => ({ ...p, stackSize: v }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select stack size" />
                </SelectTrigger>
                <SelectContent>
                  {stackSizeOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Migration Timeline</Label>
              <Select
                value={leadForm.migrationTimeline}
                onValueChange={(v) =>
                  setLeadForm((p) => ({ ...p, migrationTimeline: v }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select timeline" />
                </SelectTrigger>
                <SelectContent>
                  {migrationTimelineOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={handleLeadSubmit}
              disabled={loading}
              className="w-full bg-[hsl(180,100%,40%)] hover:bg-[hsl(180,100%,35%)] text-white font-bold py-5 rounded-xl"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing…
                </>
              ) : (
                <>
                  Unlock Results <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              Your data is secure. No spam.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default NeutralVsProprietaryScorecard;
