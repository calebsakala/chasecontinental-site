import { useState, useEffect } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Shield,
  Zap,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CaseStudy } from "./caseStudyData";
import { getDashboard } from "./MockDashboards";
import { BOOK_PATH } from "@/lib/bookings";

interface CaseStudyModalProps {
  study: CaseStudy;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
}

const CaseStudyModal = ({
  study,
  onClose,
  onPrev,
  onNext,
  hasPrev,
  hasNext,
}: CaseStudyModalProps) => {
  const [activeTab, setActiveTab] = useState(0);
  

  const DashboardComponent = getDashboard(study.id, activeTab);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-foreground/50"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="relative z-10 w-full max-w-5xl mx-3 sm:mx-4 my-4 sm:my-8 bg-background rounded-card sm:rounded-window overflow-hidden border border-border"
      >
        {/* Top bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 bg-background border-b border-border">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span
              className="text-xs sm:text-xs font-semibold px-2 sm:px-3 py-1 rounded-chip shrink-0"
              style={{
                background: `${study.accentColor}15`,
                color: study.accentColor,
                border: `1px solid ${study.accentColor}25`,
              }}
            >
              {study.industry}
            </span>
            <h2 className="text-sm sm:text-lg font-semibold font-heading text-foreground truncate">
              {study.platformName}
            </h2>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              onClick={onPrev}
              disabled={!hasPrev}
              className="p-1.5 sm:p-2 rounded-control hover:bg-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-muted-foreground"
              aria-label="Previous case study"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              onClick={onNext}
              disabled={!hasNext}
              className="p-1.5 sm:p-2 rounded-control hover:bg-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-muted-foreground"
              aria-label="Next case study"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-control hover:bg-accent transition-colors text-muted-foreground ml-0.5 sm:ml-1"
              aria-label="Close modal"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-4 sm:px-6 md:px-10 py-6 sm:py-8 space-y-6 sm:space-y-8">
          {/* Outcome badge */}
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-chip bg-card border border-border">
            <Zap
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"
              style={{ color: study.accentColor }}
            />
            <span className="text-xs sm:text-sm font-semibold text-foreground">
              {study.outcome}
            </span>
          </div>

          {/* Problem / Fix grid */}
          <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
            <div className="p-4 sm:p-6 rounded-card sm:rounded-card bg-card border border-border">
              <h3 className="text-xs sm:text-xs font-semibold text-muted-foreground mb-2 sm:mb-3">
                The Problem
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-foreground/90">
                {study.problem}
              </p>
            </div>
            <div
              className="p-4 sm:p-6 rounded-card sm:rounded-card border"
              style={{
                background: `${study.accentColor}06`,
                borderColor: `${study.accentColor}20`,
              }}
            >
              <h3
                className="text-xs sm:text-xs font-semibold mb-2 sm:mb-3"
                style={{ color: study.accentColor }}
              >
                The Fix
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-foreground/90">
                {study.fix}
              </p>
            </div>
          </div>

          {/* What it measures (metric names only, no claimed results) */}
          <div>
            <h3 className="text-xs sm:text-xs font-semibold text-muted-foreground mb-3 sm:mb-4">
              What It Measures
            </h3>
            <div className="flex flex-wrap gap-2">
              {study.results.map((r) => (
                <span
                  key={r.label}
                  className="rounded-chip border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground"
                >
                  {r.label}
                </span>
              ))}
            </div>
          </div>

          {/* Walkthrough with Dashboard */}
          <div>
            <h3 className="text-xs sm:text-xs font-semibold text-muted-foreground mb-3 sm:mb-4">
              Platform Walkthrough
            </h3>
            <div className="flex gap-1 mb-4 sm:mb-5 overflow-x-auto pb-1 -mx-1 px-1">
              {study.walkthrough.map((page, i) => (
                <button
                  key={page.title}
                  onClick={() => {
                    setActiveTab(i);
                  }}
                  className={`relative px-3 sm:px-4 py-1.5 sm:py-2 rounded-control text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200 overflow-hidden ${
                    activeTab === i
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground bg-accent/50"
                  }`}
                  style={
                    activeTab === i
                      ? { backgroundColor: study.accentColor }
                      : undefined
                  }
                >
                  <span className="relative z-10">{page.title}</span>
                </button>
              ))}
            </div>

            <>
              <div
                key={activeTab}
                className="space-y-4"
              >
                {/* Dashboard mockup with browser chrome */}
                {DashboardComponent && (
                  <div className="rounded-card border border-border overflow-hidden">
                    {/* Browser chrome bar */}
                    <div className="flex items-center gap-2 px-4 py-2.5 bg-secondary border-b border-border">
                      <div className="min-w-0 flex-1">
                        <div className="bg-background rounded-chip px-3 py-1 text-xs text-muted-foreground font-mono truncate max-w-xs">
                          app.chaseagents.com/{study.id}/dashboard
                        </div>
                      </div>
                      <span className="text-xs font-medium text-muted-foreground">Sample data</span>
                    </div>
                    <DashboardComponent accent={study.accentColor} />
                  </div>
                )}

                {/* Description + features */}
                <div className="p-4 sm:p-6 rounded-card sm:rounded-card bg-card border border-border">
                  <p className="text-xs sm:text-sm leading-relaxed text-foreground/90 mb-3 sm:mb-4">
                    {study.walkthrough[activeTab].description}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
                    {study.walkthrough[activeTab].features.map((f) => (
                      <div
                        key={f}
                        className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground"
                      >
                        <CheckCircle2
                          className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0"
                          style={{ color: study.accentColor }}
                        />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          </div>

          {/* AI-native callout */}
          <div className="p-4 sm:p-6 rounded-card sm:rounded-card bg-foreground/[0.03] border border-border">
            <div className="flex items-center gap-2 mb-2 sm:mb-3">
              <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-foreground shrink-0" />
              <h3 className="text-xs sm:text-xs font-semibold text-foreground">
                AI-native with deterministic reliability
              </h3>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
              {study.aiNativeCallout}
            </p>
          </div>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 sm:pt-4">
            <Button
              size="lg"
              className="w-full sm:w-auto rounded-control"
              onClick={() => window.open(BOOK_PATH, "_blank")}
            >
              Request Product Demo
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto rounded-control"
              onClick={() => window.open(BOOK_PATH, "_blank")}
            >
              Plan Implementation
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CaseStudyModal;
