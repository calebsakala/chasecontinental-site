import type { CaseStudy } from "./caseStudyData";
import { getHeroDashboard } from "./MockDashboards";

interface CaseStudyCardProps {
  study: CaseStudy;
  onClick: () => void;
}

/**
 * The picture is a drawn screen with buttons of its own, so it stands beside the card's one button and never inside
 * it. A button inside a button is not valid HTML: the browser throws the rest of a pre-built page below the footer.
 */
const CaseStudyCard = ({ study, onClick }: CaseStudyCardProps) => {
  const HeroDashboard = getHeroDashboard(study.id);

  return (
    <article className="relative flex flex-col overflow-hidden rounded-card border border-border bg-card transition-colors focus-within:ring-2 focus-within:ring-ring hover:border-foreground/30">
      <div className="h-52 overflow-hidden border-b border-border bg-stone p-4 pb-0" aria-hidden="true" {...{ inert: "" }}>
        <div className="pointer-events-none w-[154%] origin-top-left scale-[0.65] select-none overflow-hidden rounded-t-control border border-border bg-background">
          {HeroDashboard && <HeroDashboard accent={study.accentColor} />}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm text-muted-foreground">{study.industry}</p>
        <h3 className="mt-1 text-lg">
          <button type="button" onClick={onClick} className="text-left after:absolute after:inset-0 focus:outline-none">
            {study.platformName}
          </button>
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{study.outcome}</p>
      </div>
    </article>
  );
};

export default CaseStudyCard;
