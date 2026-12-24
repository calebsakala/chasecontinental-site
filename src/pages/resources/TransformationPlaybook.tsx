/*
  LEAD MAGNET #3, Ops-Led AI Transformation Playbook
  Slug: /resources/transformation-playbook
  Accent: emerald/teal | Highlight: gold
*/

import { useState, useEffect, useRef } from "react";
import { Download, ArrowRight, CheckCircle2, AlertTriangle, Workflow, BarChart3, ChevronDown, ChevronUp, BookOpen, Shield, Calendar } from "lucide-react";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { queueResourceEmail } from "@/lib/resourceEmail";

import PagePicture from "@/components/PagePicture";
import playbookPages from "@/assets/playbook/playbook-pages.jpg";
import workflowLines from "@/assets/playbook/workflow-lines.jpg";
import playbookCover from "@/assets/playbook/playbook-cover.jpg";
import { BOOK_PATH } from "@/lib/bookings";

/* ─── Constants ─── */
const META_TITLE = "AI Transformation Playbook (Free) | Chase Agents";
const META_DESC =
  "A practical guide to ship reliable AI automation, without failed pilots, wasted budget, or chaos.";
const CHASE_AGENTS_URL = "https://chaseagents.com";
const ASSET_KEY = "transformation-playbook";
const PLAYBOOK_FILE_PATH =
  "transformation-playbook/AI-Transformation-Playbook.pdf";

const getSessionId = () => {
  let sid = sessionStorage.getItem("cc_session_id");
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem("cc_session_id", sid);
  }
  return sid;
};

const ROLE_OPTIONS = [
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

const VERTICAL_OPTIONS = [
  "Logistics & Supply Chain",
  "BPO & Customer Operations",
  "E-commerce & Marketplaces",
  "Manufacturing",
  "Financial Operations",
  "Healthcare",
  "Professional Operations",
  "Technology",
  "Other",
];

const WHATS_INSIDE = [
  {
    icon: AlertTriangle,
    text: "The 5 reasons AI pilots fail in production (and how to prevent each)",
  },
  {
    icon: CheckCircle2,
    text: "A simple workflow selection checklist (what to automate first)",
  },
  {
    icon: Shield,
    text: 'The "exceptions + approvals" design pattern (so it doesn\'t break)',
  },
  { icon: Workflow, text: "Implementation checklist (from build to rollout)" },
  { icon: BarChart3, text: "Measurement: how to prove ROI and reliability" },
];

const WHY_THIS_WORKS = [
  {
    icon: Workflow,
    title: "We start with the workflow, not the tool",
    desc: "Most transformations fail because teams buy tools first. We map the workflow, identify exceptions, then select the right automation approach.",
  },
  {
    icon: Shield,
    title: "We design for edge cases up front",
    desc: "Exceptions kill automation. We build approval flows, fallback paths, and human escalation into the design, before you hit production.",
  },
  {
    icon: BarChart3,
    title: "We measure outcomes, then expand",
    desc: "Ship fast, prove value, expand systematically. Every automation has clear success metrics tracked from day one.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Is this technical?",
    a: "No. This playbook is written for operations leaders and transformation leads, not engineers. It focuses on strategy, process design, and execution frameworks.",
  },
  {
    q: "How long is it?",
    a: "About 25 pages. It's designed to be actionable, not academic. You can read it in one sitting and start applying it the same day.",
  },
  {
    q: "Who is it for?",
    a: "Operations leaders, transformation managers, and senior executives who want AI automation that actually works, without failed pilots or wasted budget.",
  },
  {
    q: "What if we have messy data?",
    a: "The playbook specifically addresses this. We show you how to identify data dependencies, work around quality issues, and build validation into your workflows.",
  },
  {
    q: "Do you implement this?",
    a: "Yes. Chase Agents is built around the exact approach described in this playbook. Explore it first, then book a meeting if you want implementation help.",
  },
  {
    q: "What happens after download?",
    a: "You'll get immediate access to the PDF. Then you can explore Chase Agents or book a meeting to discuss how this applies to your workflows.",
  },
];

const trackEvent = async (
  eventName: string,
  payload: Record<string, unknown> = {},
  leadId?: string,
) => {
  try {
    await supabase.from("events").insert({
      event_name: eventName,
      session_id: getSessionId(),
      lead_id: leadId || null,
      event_payload: { ...payload, asset_key: ASSET_KEY },
    });
  } catch (e) {
    console.error("Event tracking error:", e);
  }
};

/* ─── Component ─── */
const TransformationPlaybook = () => {
  const { toast } = useToast();
  const formRef = useRef<HTMLDivElement>(null);

  const [phase, setPhase] = useState<"landing" | "complete">("landing");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Lead form
  const [leadForm, setLeadForm] = useState({
    name: "",
    email: "",
    company: "",
    role: "",
    vertical: "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [leadId, setLeadId] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState("");

  useEffect(() => {
    trackEvent("page_view");
  }, []);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return; // Bot trap
    if (!leadForm.name || !leadForm.email) {
      toast({
        title: "Please fill in your name and email",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const trimmedName = leadForm.name.trim();
      const normalizedEmail = leadForm.email.toLowerCase().trim();
      const company = leadForm.company.trim() || null;
      let browserDownloadStarted = false;

      // Check existing lead
      const { data: existing } = await supabase
        .from("leads")
        .select("id")
        .eq("email", normalizedEmail)
        .maybeSingle();

      let finalLeadId = existing?.id;

      if (!existing) {
        const { data: newLead, error: leadErr } = await supabase
          .from("leads")
          .insert({
            name: trimmedName,
            email: normalizedEmail,
            company,
            role: leadForm.role || null,
            vertical: leadForm.vertical || null,
          })
          .select("id")
          .single();

        if (leadErr) throw leadErr;
        finalLeadId = newLead.id;
      }

      setLeadId(finalLeadId);
      await trackEvent("lead_submit", { lead_id: finalLeadId }, finalLeadId);

      // Get signed URL for PDF
      await trackEvent("download_start", {}, finalLeadId);
      const { data: signedData, error: signErr } = await supabase.storage
        .from("lead-magnets")
        .createSignedUrl(PLAYBOOK_FILE_PATH, 3600);

      if (signErr || !signedData?.signedUrl) {
        console.error("Signed URL error:", signErr);
      } else {
        setPdfUrl(signedData.signedUrl);
        try {
          const pdfResponse = await fetch(signedData.signedUrl);
          if (!pdfResponse.ok) throw new Error("PDF download failed");
          const pdfBlob = await pdfResponse.blob();
          const downloadUrl = URL.createObjectURL(pdfBlob);
          const link = document.createElement("a");
          link.href = downloadUrl;
          link.download = "AI-Transformation-Playbook.pdf";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(downloadUrl);
          browserDownloadStarted = true;
        } catch (downloadError) {
          console.error("Browser download fallback triggered:", downloadError);
        }
      }

      // Record download
      await supabase.from("downloads").insert({
        lead_id: finalLeadId,
        asset_key: ASSET_KEY,
        file_path: PLAYBOOK_FILE_PATH,
        downloaded_at: new Date().toISOString(),
      });

      await trackEvent("download_complete", {}, finalLeadId);
      const emailResult = await queueResourceEmail({
        assetKey: ASSET_KEY,
        leadId: finalLeadId,
        name: trimmedName,
        email: normalizedEmail,
        company,
        filePath: PLAYBOOK_FILE_PATH,
        allowResend: true,
      });

      if (emailResult === null) {
        throw new Error("Playbook email trigger failed.");
      }

      if (!emailResult.success) {
        throw new Error(
          emailResult.errorMessage || "Playbook email trigger failed.",
        );
      }

      if (emailResult.skipped && !emailResult.unsubscribed) {
        throw new Error(
          emailResult.errorMessage ||
            "Playbook email was skipped instead of being sent.",
        );
      }

      setPhase("complete");

      toast({
        title: "Success!",
        description: emailResult.unsubscribed
          ? "Your playbook is ready. Your browser download should start automatically."
          : browserDownloadStarted
            ? "Your playbook is ready. Your browser download should start automatically, and we sent a backup copy by email."
            : "Your playbook is ready. If the download did not start, use the private link we just sent by email.",
      });
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Please try again.";

      console.error("Submit error:", err);
      toast({
        title: "Something went wrong",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookCall = () => {
    trackEvent("book_call_click", {}, leadId || undefined);
    window.open(BOOK_PATH, "_blank");
  };

  const handleExploreChaseAgents = () => {
    trackEvent("explore_chase_agents_click", {}, leadId || undefined);
    window.open(CHASE_AGENTS_URL, "_blank");
  };

  return (
    <>
      <Helmet>
        <title>{META_TITLE}</title>
        <meta name="description" content={META_DESC} />
        <meta property="og:title" content={META_TITLE} />
        <meta property="og:description" content={META_DESC} />
        <meta name="twitter:title" content={META_TITLE} />
        <meta name="twitter:description" content={META_DESC} />
      </Helmet>

      <div className="min-h-screen bg-background text-foreground">
        <Header />

        {/* ─── Hero Section ─── */}
        <section className="relative overflow-hidden pt-28 pb-4 md:pt-36">
          {/* Background */}
          

          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              {/* Left: Copy */}
              <div
              >
                <span className="inline-block mb-4 rounded-chip border border-border bg-secondary px-4 py-1.5 text-xs font-semibold text-muted-foreground">
                  Free Playbook
                </span>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold font-heading mb-6 leading-tight">
                  A practical playbook to ship AI automation,{" "}
                  <span className="text-teal">
                    without failed pilots.
                  </span>
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl">
                  The step-by-step approach we use to move from manual work to
                  reliable automation that teams actually adopt.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button
                    size="lg"
                    onClick={scrollToForm}
                   
                  >
                    <Download className="mr-2 h-5 w-5" />
                    Download the playbook
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={handleExploreChaseAgents}
                  >
                    Explore Chase Agents
                  </Button>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">
                  Instant access. No spam.
                </p>
              </div>

              {/* Right: Playbook Visual */}
              <div
                className="relative"
              >
                <div className="relative">
                  {/* Main playbook cover */}
                  <div className="relative overflow-hidden rounded-window">
                    <img src={workflowLines} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    <img
                      src={playbookCover}
                      alt="AI Transformation Playbook Cover"
                      className="relative mx-auto my-10 h-auto w-3/4 rounded-card"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <PagePicture src={playbookPages} alt="Pages from the AI Transformation Playbook" />
      </section>

        {/* ─── Stats Band ─── */}
        <section className="py-12 border-y border-border bg-stone">
          <div className="mx-auto max-w-5xl px-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-8 text-center">
              <div>
                <p className="text-3xl md:text-4xl font-semibold text-foreground">
                  48%
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  of digital initiatives meet outcomes
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Gartner, 2024
                </p>
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-semibold text-foreground">
                  $4T
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  global DX spend by 2027
                </p>
                <p className="text-xs text-muted-foreground mt-1">IDC</p>
              </div>
              <div className="col-span-2 md:col-span-1">
                <p className="text-3xl md:text-4xl font-semibold text-foreground">
                  74%
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  of companies struggle to scale value from AI
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  BCG, 2024
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── What's Inside ─── */}
        <section className="py-12 md:py-28">
          <div className="mx-auto max-w-5xl px-6">
            <div
              className="text-center mb-12"
            >
              <span className="inline-block mb-3 text-muted-foreground font-semibold text-sm">
                What's inside
              </span>
              <h2 className="text-3xl md:text-4xl font-semibold font-heading">
                Everything you need to ship automation that works
              </h2>
            </div>

            <div className="grid gap-4">
              {WHATS_INSIDE.map((item, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 p-5 rounded-card bg-card border border-border hover:border-border transition-colors"
                >
                  <div className="flex-shrink-0 w-10 h-10 rounded-control bg-secondary flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-teal" />
                  </div>
                  <p className="text-lg font-medium pt-1.5">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Why This Works ─── */}
        <section className="py-12 md:py-28 bg-stone">
          <div className="mx-auto max-w-6xl px-6">
            <div
              className="text-center mb-12"
            >
              <span className="inline-block mb-3 text-muted-foreground font-semibold text-sm">
                Why this works
              </span>
              <h2 className="text-3xl md:text-4xl font-semibold font-heading">
                The approach that makes transformation stick
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {WHY_THIS_WORKS.map((card, i) => (
                <div
                  key={i}
                  className="group relative p-6 rounded-card bg-card border border-border hover:border-border transition-all duration-300"
                >
                  
                  <div className="relative">
                    <div className="w-12 h-12 rounded-card bg-secondary flex items-center justify-center mb-4">
                      <card.icon className="w-6 h-6 text-teal" />
                    </div>
                    <h3 className="text-xl font-semibold mb-3">{card.title}</h3>
                    <p className="text-muted-foreground">{card.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Opt-in Form / Thank You ─── */}
        <section ref={formRef} className="py-12 md:py-28" id="download">
          <div className="mx-auto max-w-4xl px-6">
            <>
              {phase === "landing" ? (
                <div
                  key="form"
                  className="relative"
                >
                  {/* Glow */}
                  

                  <div className="bg-card border border-border rounded-card p-8 md:p-12">
                    <div className="text-center mb-8">
                      <BookOpen className="w-12 h-12 text-teal mx-auto mb-4" />
                      <h2 className="text-2xl md:text-3xl font-semibold font-heading mb-2">
                        Get your free playbook
                      </h2>
                      <p className="text-muted-foreground">
                        Enter your details below for instant access.
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                      <input
                        type="text"
                        name="website"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                        className="hidden"
                        tabIndex={-1}
                        autoComplete="off"
                      />

                      <div className="grid md:grid-cols-2 gap-5">
                        <div>
                          <Label htmlFor="name">Name *</Label>
                          <Input
                            id="name"
                            placeholder="Your name"
                            value={leadForm.name}
                            onChange={(e) =>
                              setLeadForm({ ...leadForm, name: e.target.value })
                            }
                            required
                            className="mt-1.5"
                          />
                        </div>
                        <div>
                          <Label htmlFor="email">Work email *</Label>
                          <Input
                            id="email"
                            type="email"
                            placeholder="you@company.com"
                            value={leadForm.email}
                            onChange={(e) =>
                              setLeadForm({
                                ...leadForm,
                                email: e.target.value,
                              })
                            }
                            required
                            className="mt-1.5"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="company">Company</Label>
                        <Input
                          id="company"
                          placeholder="Your company"
                          value={leadForm.company}
                          onChange={(e) =>
                            setLeadForm({
                              ...leadForm,
                              company: e.target.value,
                            })
                          }
                          className="mt-1.5"
                        />
                      </div>

                      <div className="grid md:grid-cols-2 gap-5">
                        <div>
                          <Label htmlFor="role">Role</Label>
                          <select
                            id="role"
                            value={leadForm.role}
                            onChange={(e) =>
                              setLeadForm({ ...leadForm, role: e.target.value })
                            }
                            className="mt-1.5 w-full h-10 rounded-chip border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <option value="">Select your role</option>
                            {ROLE_OPTIONS.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <Label htmlFor="vertical">Industry</Label>
                          <select
                            id="vertical"
                            value={leadForm.vertical}
                            onChange={(e) =>
                              setLeadForm({
                                ...leadForm,
                                vertical: e.target.value,
                              })
                            }
                            className="mt-1.5 w-full h-10 rounded-chip border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <option value="">Select your industry</option>
                            {VERTICAL_OPTIONS.map((v) => (
                              <option key={v} value={v}>
                                {v}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <Button
                        type="submit"
                        size="lg"
                        disabled={submitting}
                        className="w-full"
                      >
                        {submitting ? (
                          <>
                            <div className="w-5 h-5 border-2 border-border border-t-white rounded-full animate-spin mr-2" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Download className="mr-2 h-5 w-5" />
                            Download the playbook
                          </>
                        )}
                      </Button>

                      <p className="text-center text-xs text-muted-foreground">
                        By downloading, you agree to receive occasional emails
                        from Chase Agents. Unsubscribe anytime.
                      </p>
                    </form>
                  </div>
                </div>
              ) : (
                <div
                  key="complete"
                  className="relative"
                >
                  {/* Glow */}
                  

                  <div className="bg-card border border-border rounded-card p-8 md:p-12 text-center">
                    <div className="w-16 h-16 rounded-control bg-secondary flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 className="w-8 h-8 text-teal" />
                    </div>
                    <h2 className="text-2xl md:text-3xl font-semibold font-heading mb-2">
                      Your playbook is ready!
                    </h2>
                    <p className="text-muted-foreground mb-8">
                      Your browser download should start automatically. We are
                      also sending a private access link to your inbox so you
                      can reopen the playbook later.
                    </p>

                    {pdfUrl && (
                      <Button
                        size="lg"
                        asChild
                        className="mb-8"
                      >
                        <a
                          href={pdfUrl}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Download className="mr-2 h-5 w-5" />
                          Download PDF
                        </a>
                      </Button>
                    )}

                    {!pdfUrl && (
                      <p className="mb-8 text-sm text-muted-foreground">
                        The browser download did not start automatically. Use
                        the emailed link once it arrives, or submit the form
                        again from this page if you need a fresh attempt.
                      </p>
                    )}

                    {/* 3-Step Start Here */}
                    <div className="border-t border-border pt-8 mt-8">
                      <h3 className="text-lg font-semibold mb-6">Start here:</h3>
                      <div className="grid md:grid-cols-3 gap-6 text-left">
                        <div className="flex gap-4">
                          <div className="flex-shrink-0 w-8 h-8 rounded-control bg-secondary flex items-center justify-center text-teal font-semibold text-sm">
                            1
                          </div>
                          <div>
                            <p className="font-medium">Read the playbook</p>
                            <p className="text-sm text-muted-foreground">
                              ~30 min to understand the full approach
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-4">
                          <div className="flex-shrink-0 w-8 h-8 rounded-control bg-secondary flex items-center justify-center text-teal font-semibold text-sm">
                            2
                          </div>
                          <div>
                            <p className="font-medium">Pick one workflow</p>
                            <p className="text-sm text-muted-foreground">
                              Use the selection checklist on page 8
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-4">
                          <div className="flex-shrink-0 w-8 h-8 rounded-control bg-secondary flex items-center justify-center text-teal font-semibold text-sm">
                            3
                          </div>
                          <div>
                            <p className="font-medium">Book a meeting</p>
                            <p className="text-sm text-muted-foreground">
                              We'll help you apply it to your context
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Book Call CTA */}
                    <div className="mt-8 pt-8 border-t border-border">
                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Button
                          size="lg"
                          onClick={handleExploreChaseAgents}
                         
                        >
                          <ArrowRight className="mr-2 h-5 w-5" />
                          Explore Chase Agents
                        </Button>
                        <Button
                          size="lg"
                          variant="outline"
                          onClick={handleBookCall}
                         
                        >
                          <Calendar className="mr-2 h-5 w-5" />
                          Book a meeting
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          </div>
        </section>

        {/* ─── FAQ ─── */}
        <section className="py-12 md:py-28 bg-stone">
          <div className="mx-auto max-w-3xl px-6">
            <div
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-semibold font-heading">
                Frequently asked questions
              </h2>
            </div>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item, i) => (
                <div
                  key={i}
                  className="border border-border rounded-card overflow-hidden bg-card"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between p-5 text-left hover:bg-secondary transition-colors"
                  >
                    <span className="font-medium pr-4">{item.q}</span>
                    {openFaq === i ? (
                      <ChevronUp className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    )}
                  </button>
                  <>
                    {openFaq === i && (
                      <div
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 text-muted-foreground">
                          {item.a}
                        </div>
                      </div>
                    )}
                  </>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Final CTA ─── */}
        <section className="py-12 md:py-28">
          <div className="mx-auto max-w-4xl px-6 text-center">
            <div
            >
              <h2 className="text-3xl md:text-4xl font-semibold font-heading mb-4">
                Ready to ship automation that actually works?
              </h2>
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                Download the playbook and start building reliable AI automation
                today.
              </p>
              <Button
                size="lg"
                onClick={scrollToForm}
               
              >
                <Download className="mr-2 h-5 w-5" />
                Get the free playbook
              </Button>
              <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  size="lg"
                  variant="outline"
                  onClick={handleExploreChaseAgents}
                >
                  <ArrowRight className="mr-2 h-5 w-5" />
                  Explore Chase Agents
                </Button>
                <Button size="lg" variant="outline" onClick={handleBookCall}>
                  <Calendar className="mr-2 h-5 w-5" />
                  Book a meeting
                </Button>
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </div>
    </>
  );
};

export default TransformationPlaybook;
