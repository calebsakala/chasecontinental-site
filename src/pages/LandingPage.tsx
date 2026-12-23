import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { BOOK_LABEL, BOOK_PATH } from "@/lib/bookings";
import dayWide from "@/assets/home/screen-day-wide.webp";
import dayPhone from "@/assets/home/screen-day-phone.webp";
import runsWide from "@/assets/home/screen-runs-wide.webp";
import runsPhone from "@/assets/home/screen-runs-phone.webp";

const CHASE_AGENTS_URL = "https://chaseagents.com";

/** `logo` is left out until the client's own logo file is here: the name is then written in plain type. */
type Client = { name: string; logo?: string; size?: string };
const CLIENTS: Client[] = [
  { name: "CCID", logo: "/static/images/ccid-logo.svg", size: "max-h-10" },
  { name: "Heineken", logo: "/static/images/heineken-logo.svg", size: "max-h-9" },
  { name: "Gallo Music Group", logo: "/static/images/gallo-music-logo.png" },
  { name: "National Debt Counsellors", logo: "/static/images/ndc-logo.webp", size: "max-h-9" },
  { name: "Moya App", logo: "/static/images/moya-logo.png", size: "max-h-6" },
  { name: "Cosmo ICT", logo: "/static/images/cosmoict-logo.svg" },
  { name: "Liquid Chain" },
  { name: "Datafree", logo: "/static/images/datafree-logo.png" },
  { name: "Telepride", logo: "/static/images/telepride-logo.png", size: "max-h-10" },
  { name: "HealthyMe Living", logo: "/static/images/healthymeliving-logo.png", size: "max-h-9" },
];

// Own-results figures stay off the home page; the case-study pages carry the detail.
const RESULTS = [
  {
    href: "/case-study/",
    // A page of its own, outside the app.
    outside: true,
    client: "Moya App",
    logo: "/static/images/moya-logo.png",
    text: "A weeks-long market-research cycle moved onto AI automation, so the research team spends its time on analysis instead of assembly.",
  },
  {
    href: "/blog/case-study-building-practical-ai-capacity-with-the-ccid",
    client: "CCID",
    logo: "/static/images/ccid-logo.svg",
    text: "Manual workflows moved into one modern operational system, with automation and visibility across the whole organisation.",
  },
  {
    href: "/resources/heineken-case-study",
    client: "Heineken",
    logo: "/static/images/heineken-logo.svg",
    text: "Field data for the glass-recovery programme with Greenway Africa: cleaned, structured and tracked to a monthly dashboard.",
  },
];

const STEPS = [
  { title: "Understand the business", text: "We map how the work runs today, and where a person's judgement matters." },
  { title: "Fix the process", text: "We redesign it before we automate it." },
  { title: "Structure the information", text: "We get the data and the knowledge right first." },
  { title: "Build, deploy, measure", text: "The smallest automation at the biggest bottleneck, tested on live work." },
];

const SECTORS_TEXT =
  "Logistics and supply chain, BPO and customer operations, e-commerce and marketplaces, sales and revenue operations, mining and natural resources, iGaming and digital entertainment, manufacturing, government and the public sector.";

const TEAM = [
  {
    name: "Charles K. Chirongoma",
    role: "CEO, product-led transformation",
    bio: "Charles builds systems that make organisations run better. With a background spanning economics, data and industrial development, he has led digital transformation across complex, multi-regional environments, turning slow, manual operations into fast, measurable execution.",
    image: "/static/images/team/charles.png",
    links: [
      ["LinkedIn", "https://www.linkedin.com/in/charles-k-chirongoma-41327716b/"],
      ["X", "https://x.com/tue_sday"],
    ],
  },
  {
    name: "Caleb Sakala",
    role: "CTO, product and engineering",
    bio: "Caleb is a product and engineering leader who has delivered software and AI initiatives across the US, Brazil and Cyprus. He builds high-quality systems that perform reliably in real-world business conditions.",
    image: "/static/images/team/caleb.jpg",
    links: [
      ["LinkedIn", "https://www.linkedin.com/in/calebsakala"],
      ["X", "https://x.com/bytecaleb"],
    ],
  },
  {
    name: "Zaydaan Mahomed",
    role: "Director, strategy and growth",
    bio: "Zaydaan is a founder and director with close to a decade building ventures across technology, mining and services. He founded and leads ZAR Miners and has held director and commercial leadership roles across South Africa, with deep experience in blockchain, digital assets and operations.",
    image: "/static/images/team/zaydaan.jpg",
    links: [["LinkedIn", "https://www.linkedin.com/in/zaydaan-mahomed-91000a72"]],
  },
];

const title = "text-[28px] font-medium leading-[1.15] tracking-[-0.02em] text-foreground md:text-[38px]";
const wrap = "mx-auto max-w-6xl px-5 sm:px-8";

type Shot = { src: string; w: number; h: number };
const DAY: Record<"wide" | "phone", Shot> = { wide: { src: dayWide, w: 2000, h: 1250 }, phone: { src: dayPhone, w: 780, h: 1280 } };
const RUNS: Record<"wide" | "phone", Shot> = { wide: { src: runsWide, w: 2000, h: 920 }, phone: { src: runsPhone, w: 708, h: 772 } };

/** A real screen of the product: one picture for a computer, another taken on a phone, so its words can be read. */
const Screen = ({ of, alt, first = false }: { of: typeof DAY; alt: string; first?: boolean }) => (
  <picture>
    <source media="(min-width: 768px)" srcSet={of.wide.src} width={of.wide.w} height={of.wide.h} />
    <img
      src={of.phone.src}
      width={of.phone.w}
      height={of.phone.h}
      alt={alt}
      loading={first ? "eager" : "lazy"}
      {...(first ? { fetchpriority: "high" } : {})}
      className="block h-auto w-full rounded-card border border-foreground/15 bg-background "
    />
  </picture>
);

const LandingPage = () => (
  <div className="min-h-screen bg-background">
    <Header />

    <main className="pt-16">
      {/* What we do, for whom, what to press; then the work itself. */}
      <section>
        <div className={`${wrap} pb-12 pt-12 md:pb-16 md:pt-20`}>
          <h1 className="text-[40px] font-medium leading-[1.06] tracking-[-0.03em] text-foreground md:text-[clamp(44px,5.2vw,70px)]">
            We build software that changes <span className="text-teal-ink md:block">the way people work.</span>
          </h1>
          <div className="mt-6 flex flex-col gap-7 md:mt-8 md:flex-row md:items-end md:justify-between md:gap-12">
            <p className="max-w-xl text-[17px] leading-relaxed text-foreground/80 md:text-xl md:leading-relaxed">
              For organisations where too much is still done by hand: we redesign how the work is done, then build the AI
              automation and custom software that does it.
            </p>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button size="lg" asChild><Link to={BOOK_PATH}>{BOOK_LABEL}</Link></Button>
              <Button size="lg" variant="outline" asChild><Link to="/products">See our work</Link></Button>
            </div>
          </div>
          <div className="mt-10 rounded-window bg-stone p-3 md:mt-14 md:p-8">
            <Screen first of={DAY} alt="The first page of Chase Agents: a box to describe a job, and under it what is waiting for a person, such as 42 payment reminders to approve." />
            <p className="mt-3 px-1 text-sm text-muted-foreground md:mt-5">Chase Agents, our own platform. The data on screen is invented.</p>
          </div>
        </div>
      </section>

      <section aria-label="Clients and partners" className="border-y border-border">
        <div className={`${wrap} py-10 md:py-14`}>
          <h2 className="text-[15px] font-normal leading-normal tracking-normal text-muted-foreground">Trusted by</h2>
          <ul className="mt-5 grid grid-cols-3 items-center gap-x-6 gap-y-7 md:mt-7 md:grid-cols-5 md:gap-y-9">
            {CLIENTS.map((c) => (
              <li key={c.name} className="flex h-10 items-center">
                {c.logo ? (
                  <img src={c.logo} alt={c.name} loading="lazy" className={`w-auto max-w-full object-contain object-left md:max-w-[140px] ${c.size ?? "max-h-8"}`} />
                ) : (
                  <span className="text-base font-semibold tracking-[-0.01em] text-foreground md:text-lg">{c.name}</span>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5 border-t border-border pt-7">
            <span className="text-base font-semibold text-foreground">Meta Tech Provider</span>
            <span className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <span className="w-full text-[15px] text-muted-foreground sm:w-auto">Backed by</span>
              <img src="/static/images/google-cloud-startups.webp" alt="Google Cloud for Startups" loading="lazy" className="h-[30px] w-auto" />
              <img src="/static/images/ms-startups-badge.png" alt="Microsoft for Startups Founders Hub" loading="lazy" className="h-[30px] w-auto rounded-chip" />
            </span>
          </div>
        </div>
      </section>

      <section id="products" className={`${wrap} scroll-mt-16 py-14 md:py-24`}>
        <div className="md:flex md:items-end md:justify-between md:gap-14">
          <div className="max-w-2xl">
            <h2 className={title}>Chase Agents: the flexibility of AI with the reliability of code.</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-muted-foreground">
              AI plans the work. Code carries it out, the same way every time. You see every step, every decision and
              every cost, and you choose where a person signs off.
            </p>
          </div>
          <Button size="lg" variant="outline" className="mt-7 shrink-0 md:mt-0" asChild>
            <a href={CHASE_AGENTS_URL} target="_blank" rel="noopener noreferrer">
              Try Chase Agents <ArrowUpRight aria-hidden />
            </a>
          </Button>
        </div>
        <div className="mt-9 md:mt-12">
          <Screen of={RUNS} alt="Four automations in Chase Agents, each with its steps and its last runs. Two broke off, and each says in words what to do." />
        </div>
      </section>

      <section id="results" className="scroll-mt-16 border-t border-border">
        <div className={`${wrap} py-14 md:py-24`}>
          <h2 className={title}>Work we have done</h2>
          <ul className="mt-6 md:mt-10">
            {RESULTS.map((r) => {
              const row = "group grid gap-3 border-t border-border py-6 md:grid-cols-[180px_1fr_auto] md:items-center md:gap-10 md:py-8";
              const inside = (
                <>
                  <span className="flex h-9 items-center">
                    <img src={r.logo} alt={r.client} loading="lazy" className="max-h-9 w-auto max-w-[130px] object-contain object-left" />
                  </span>
                  <span className="max-w-2xl text-[17px] leading-relaxed text-foreground">{r.text}</span>
                  <span className="inline-flex items-center gap-2 text-base font-medium text-foreground underline decoration-foreground/30 underline-offset-4 group-hover:decoration-foreground">
                    Read the case <ArrowRight className="h-4 w-4" aria-hidden />
                  </span>
                </>
              );
              return (
                <li key={r.client}>
                  {r.outside ? <a href={r.href} className={row}>{inside}</a> : <Link to={r.href} className={row}>{inside}</Link>}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="border-t border-border">
        <div className={`${wrap} py-14 md:py-24`}>
        <h2 className={`${title} max-w-2xl`}>We start with your business, not with technology.</h2>
        <ol className="mt-8 grid gap-6 md:mt-12 md:grid-cols-4 md:gap-8">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4 md:block md:border-t md:border-foreground md:pt-5">
              <span className="w-5 shrink-0 text-[17px] font-medium text-muted-foreground" aria-hidden>{i + 1}</span>
              <div className="md:mt-3">
                <h3 className="text-[17px] font-medium leading-snug tracking-normal text-foreground md:text-lg">{s.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-12 border-t border-border pt-7 md:mt-16 md:flex md:gap-14">
          <h2 className="shrink-0 text-[17px] font-medium leading-relaxed tracking-normal text-foreground">Where we work</h2>
          <p className="mt-2 text-[17px] leading-relaxed text-muted-foreground md:mt-0">{SECTORS_TEXT}</p>
        </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className={`${wrap} py-14 md:py-24`}>
          <h2 className={title}>Who you will talk to</h2>
          <ul className="mt-8 grid gap-7 md:mt-12 md:grid-cols-3 md:gap-8">
            {TEAM.map((m) => (
              <li key={m.name} className="flex gap-4 md:block">
                <img src={m.image} alt="" loading="lazy" width={112} height={112} className="h-20 w-20 shrink-0 rounded-card object-cover md:h-28 md:w-28" />
                <div className="min-w-0 md:mt-4">
                  <h3 className="text-[17px] font-medium leading-snug tracking-normal text-foreground">{m.name}</h3>
                  <p className="text-[15px] text-muted-foreground">{m.role}</p>
                  <details className="group mt-1 text-[15px]">
                    <summary className="inline-flex min-h-[32px] cursor-pointer items-center text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">
                      About {m.name.split(" ")[0]}
                    </summary>
                    <p className="mt-1 leading-relaxed text-muted-foreground">{m.bio}</p>
                    <p className="mt-2 flex gap-5">
                      {m.links.map(([label, href]) => (
                        <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[32px] items-center text-foreground underline underline-offset-4">
                          {label}
                        </a>
                      ))}
                    </p>
                  </details>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-border bg-stone">
        <div className={`${wrap} py-14 md:flex md:items-end md:justify-between md:gap-14 md:py-24`}>
          <div className="max-w-2xl">
            <h2 className={title}>Ready to automate the work slowing your team down?</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-foreground/80">
              We find the workflow holding back your growth and show you a clear path to automating it. No obligation.
            </p>
          </div>
          <Button size="lg" className="mt-7 w-full shrink-0 md:mt-0 md:w-auto" asChild><Link to={BOOK_PATH}>{BOOK_LABEL}</Link></Button>
        </div>
      </section>
    </main>

    <Footer />
  </div>
);

export default LandingPage;
