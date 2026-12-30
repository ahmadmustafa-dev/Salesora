"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Icon from "@/components/Icon";
import { MotionLink } from "@/components/MotionLink";
import { LandingFaq, LandingMobileNav, LandingPricing } from "@/components/LandingInteractive";
import { fadeIn, slideUp, slideDown, staggerContainer, hoverScale, listItem } from "@/lib/animations";

const features = [
  {
    icon: "discover" as const,
    title: "Find the right accounts",
    description: "Organize target accounts and buyer context so the team can focus on the prospects that fit.",
  },
  {
    icon: "outreach" as const,
    title: "Make outreach more relevant",
    description: "Build thoughtful multi-channel follow-up plans around the signals and context you already have.",
  },
  {
    icon: "meetings" as const,
    title: "Keep the conversation connected",
    description: "Bring meeting notes, objections, commitments, and customer language into the deal story.",
  },
  {
    icon: "pipeline" as const,
    title: "See why a deal is at risk",
    description: "Understand the factors behind deal risk and spot missing buying-committee coverage earlier.",
  },
  {
    icon: "overview" as const,
    title: "Plan with forecast scenarios",
    description: "Compare best, likely, and conservative outcomes with the reasoning behind each view.",
  },
  {
    icon: "insights" as const,
    title: "Turn customer signals into learning",
    description: "Surface recurring objections, product requests, and win/loss patterns to inform what happens next.",
  },
];

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <motion.p
      variants={slideUp}
      initial="hidden"
      animate="visible"
      className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700"
    >
      {children}
    </motion.p>
  );
}

function CheckMark() {
  return (
    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700" aria-hidden="true">
      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="m3 8 3.2 3.2L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export default function LandingPageClient() {
  return (
    <motion.div
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      className="min-h-screen overflow-hidden bg-[#f7f8fc] text-slate-950"
    >
      <motion.header
        variants={slideDown}
        initial="hidden"
        animate="visible"
        className="relative z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="Salesora home">
            <motion.span
              {...hoverScale}
              className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-lg font-bold text-white shadow-sm shadow-brand-600/25"
            >
              S
            </motion.span>
            <span>
              <span className="block text-base font-semibold tracking-tight">Salesora</span>
              <span className="block text-[11px] text-slate-500">Revenue clarity, together</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
            <a href="#platform" className="text-sm text-slate-600 transition hover:text-slate-950">Platform</a>
            <a href="#how-it-helps" className="text-sm text-slate-600 transition hover:text-slate-950">How it helps</a>
            <a href="#pricing" className="text-sm text-slate-600 transition hover:text-slate-950">Pricing</a>
            <a href="#faq" className="text-sm text-slate-600 transition hover:text-slate-950">FAQ</a>
            <a href="#founder" className="text-sm text-slate-600 transition hover:text-slate-950">Founder</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/sign-in" className="hidden text-sm font-medium text-slate-700 transition hover:text-brand-700 sm:inline-flex">
              Live workspace
            </Link>
            <MotionLink {...hoverScale} href="/overview" className="hidden items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 sm:inline-flex">
              Explore the demo
              <Icon name="arrowRight" size={16} />
            </MotionLink>
            <LandingMobileNav />
          </div>
        </div>
      </motion.header>

      <main>
        <motion.section
          variants={slideUp}
          initial="hidden"
          animate="visible"
          className="relative isolate"
        >
          <div className="pointer-events-none absolute -right-36 -top-20 -z-10 h-[34rem] w-[34rem] rounded-full bg-brand-200/50 blur-3xl" />
          <div className="pointer-events-none absolute -left-44 top-52 -z-10 h-80 w-80 rounded-full bg-sky-100 blur-3xl" />
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-28">
            <motion.div variants={staggerContainer} initial="hidden" animate="visible">
              <motion.div variants={slideUp} initial="hidden" animate="visible" className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-brand-800 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-brand-500" />
                One connected view of your go-to-market
              </motion.div>
              <motion.h1 variants={slideUp} initial="hidden" animate="visible" className="mt-6 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-slate-950 sm:text-5xl lg:text-6xl">
                Make every sales signal count.
              </motion.h1>
              <motion.p variants={slideUp} initial="hidden" animate="visible" className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                Salesora brings account discovery, outreach sequences, meeting insights, and explainable deal health together—so your team can see what to do next and why.
              </motion.p>
              <motion.div variants={slideUp} initial="hidden" animate="visible" className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/overview" className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-brand-600/20 transition hover:-translate-y-0.5 hover:bg-brand-700">
                  Launch interactive demo <Icon name="arrowRight" size={17} />
                </Link>
                <Link href="/sign-in" className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50">
                  Sign in to live workspace
                </Link>
              </motion.div>
              <motion.p variants={slideUp} initial="hidden" animate="visible" className="mt-5 max-w-lg text-xs leading-5 text-slate-500">
                Try the full interactive demo right away—no sign-up needed. Live CRM sync and outbound message sending are not connected.
              </motion.p>
              <motion.div variants={slideUp} initial="hidden" animate="visible" className="mt-9 flex flex-wrap gap-x-7 gap-y-3 border-t border-slate-200 pt-6 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-2"><Icon name="discover" size={16} /> Find the right accounts</span>
                <span className="inline-flex items-center gap-2"><Icon name="pipeline" size={16} /> Explain deal health</span>
                <span className="inline-flex items-center gap-2"><Icon name="insights" size={16} /> Learn from customer voice</span>
              </motion.div>
            </motion.div>

            <div className="relative mx-auto w-full max-w-[570px]">
              <div className="absolute -left-5 top-16 hidden h-24 w-24 rounded-3xl border border-white/80 bg-white/70 shadow-xl shadow-slate-300/30 backdrop-blur sm:block" />
              <div className="absolute -right-4 bottom-12 hidden h-20 w-20 rounded-3xl border border-white/80 bg-brand-100/80 shadow-xl shadow-brand-200/30 backdrop-blur sm:block" />
              <motion.div variants={slideUp} initial="hidden" animate="visible" className="relative rounded-[1.6rem] border border-slate-200/90 bg-white p-3 shadow-[0_30px_90px_-40px_rgba(30,64,175,0.38)] sm:p-4">
                <div className="rounded-[1.15rem] bg-[#f8faff] p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-sm font-bold text-white">S</span>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Revenue overview</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">Snapshot from the live demo</p>
                      </div>
                    </div>
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-800">DEMO DATA</span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {[
                      ["Open pipeline", "$319K"],
                      ["Closed won", "$54K"],
                      ["Active meetings", "3"],
                    ].map(([label, value]) => (
                      <motion.div key={label} variants={hoverScale} className="rounded-xl border border-slate-200/80 bg-white p-3">
                        <p className="text-[10px] leading-4 text-slate-500">{label}</p>
                        <p className="mt-1 text-lg font-semibold tracking-tight text-slate-900">{value}</p>
                      </motion.div>
                    ))}
                  </div>

                  <div className="mt-4 rounded-xl border border-slate-200/80 bg-white p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-slate-900">Deal health, with reasons</p>
                        <p className="mt-1 text-[11px] text-slate-500">Northwind Labs · $84,000</p>
                      </div>
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-800">Watch</span>
                    </div>
                    <div className="mt-4 space-y-3">
                      <div>
                        <div className="flex justify-between text-[10px] text-slate-500"><span>Buying committee engaged</span><span>2 of 3</span></div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-slate-100"><div className="h-full w-2/3 rounded-full bg-brand-500" /></div>
                      </div>
                      <div className="flex items-start gap-2.5 rounded-lg bg-amber-50/80 p-3">
                        <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                        <p className="text-[10px] leading-4 text-amber-950">Champion not actively engaged; recurring legacy CRM integration objection.</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                      <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-700"><Icon name="meetings" size={14} /> Customer voice</div>
                      <p className="mt-2 text-[11px] leading-4 text-slate-500">“How does this talk to our older Salesforce instance?”</p>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                      <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-700"><Icon name="insights" size={14} /> Win/loss loop</div>
                      <p className="mt-2 text-[11px] leading-4 text-slate-500">Multi-threaded deals win · legacy sync flagged</p>
                    </div>
                  </div>
                </div>
              </motion.div>
              <div className="absolute -bottom-5 left-6 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg shadow-slate-300/30 sm:left-10">
                <p className="text-[10px] font-medium text-slate-500">From conversations</p>
                <p className="mt-0.5 text-xs font-semibold text-slate-800">to clearer next steps</p>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section
          id="how-it-helps"
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="scroll-mt-20 border-y border-slate-200 bg-white py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-20">
              <motion.div variants={slideUp} initial="hidden" animate="visible">
                <div>
                  <SectionLabel>The problem</SectionLabel>
                  <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">Revenue work gets messy when the context is scattered.</h2>
                  <p className="mt-5 text-sm leading-7 text-slate-600">
                    Teams juggle prospect lists, inboxes, call notes, CRM fields, and forecast spreadsheets. Important signals fall between tools—and it becomes hard to tell which deal needs attention or what customers keep asking for.
                  </p>
                </div>
                <div className="mt-10 grid gap-4 sm:grid-cols-3 stagger-grid">
                  {[
                    ["Context is fragmented", "A useful detail from a meeting never makes it into the deal plan."],
                    ["Risks appear too late", "A forecast number rarely explains the missing stakeholder or stalled next step."],
                    ["Customer feedback gets lost", "Objections and product requests repeat without becoming shared learning."],
                  ].map(([title, description], index) => (
                    <motion.article key={title} variants={listItem} initial="hidden" animate="visible" className="rounded-2xl border border-slate-200 bg-[#f8faff] p-5">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-sm font-semibold text-brand-700 shadow-sm">0{index + 1}</span>
                      <h3 className="mt-5 text-sm font-semibold text-slate-900">{title}</h3>
                      <p className="mt-2 text-xs leading-5 text-slate-600">{description}</p>
                    </motion.article>
                  ))}
                </div>
              </motion.div>
              <motion.div variants={slideUp} initial="hidden" animate="visible" className="mt-10 flex flex-col gap-4 rounded-2xl bg-slate-950 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-300">The Salesora approach</p>
                  <p className="mt-2 text-lg font-medium leading-7 sm:text-xl">Put the signals in one place. Make the reasoning visible. Give the team a useful next step.</p>
                </div>
                <Link href="/overview" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-brand-50">
                  View sample dashboard <Icon name="arrowRight" size={16} />
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.section>

        <motion.section
          id="platform"
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="scroll-mt-16 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <motion.div variants={slideUp} initial="hidden" animate="visible" className="mx-auto max-w-2xl text-center">
              <SectionLabel>One revenue workspace</SectionLabel>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">From first signal to better decisions.</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">Salesora connects the work around every deal—and helps teams learn from every conversation, including the ones they lose.</p>
            </motion.div>
            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <motion.article key={feature.title} variants={hoverScale} className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-900/5">
                  <motion.span
                    {...hoverScale}
                    className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-100"
                  >
                    <Icon name={feature.icon} size={21} />
                  </motion.span>
                  <h3 className="mt-5 text-base font-semibold tracking-tight text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{feature.description}</p>
                </motion.article>
              ))}
            </motion.div>
          </div>
        </motion.section>

        <motion.section
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="border-y border-slate-200 bg-white py-20 sm:py-24"
        >
          <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <motion.div variants={slideUp} initial="hidden" animate="visible">
              <SectionLabel>Built for signal, not noise</SectionLabel>
              <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">More than a list of deals.</h2>
              <p className="mt-5 text-sm leading-7 text-slate-600">
                Salesora’s point of view is simple: the best next move should be connected to evidence your team can inspect—not an unexplained score or a generic activity reminder.
              </p>
              <Link href="/insights" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800">
                Explore customer insights <Icon name="arrowRight" size={16} />
              </Link>
            </motion.div>
            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid gap-4 sm:grid-cols-2">
              {[
                ["Explainable deal risk", "See the contributing signals behind a risk view and what could improve it."],
                ["Buying-committee coverage", "Notice when key decision roles are missing from the conversation."],
                ["Forecast scenarios", "Compare conservative, likely, and best-case outcomes with clear assumptions."],
                ["Win/loss learning", "Look for patterns in objections, outcomes, and product feedback over time."],
              ].map(([title, description]) => (
                <motion.div key={title} variants={hoverScale} className="rounded-2xl border border-slate-200 bg-[#f8faff] p-5">
                  <div className="flex items-center gap-2.5">
                    <CheckMark />
                    <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
                  </div>
                  <p className="mt-3 pl-[30px] text-xs leading-5 text-slate-600">{description}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.section>

        <motion.section
          id="pricing"
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="scroll-mt-16 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <motion.div variants={slideUp} initial="hidden" animate="visible" className="mx-auto max-w-2xl text-center">
              <SectionLabel>Early-access pricing proposal</SectionLabel>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Simple plans as Salesora takes shape.</h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">Proposed prices for early access. Contact Ahmad to discuss availability and fit; live billing is not enabled on this site.</p>
            </motion.div>
            <motion.div variants={slideUp} initial="hidden" animate="visible" className="mt-8">
              <LandingPricing />
            </motion.div>
            <motion.p variants={slideUp} initial="hidden" animate="visible" className="mt-6 text-center text-[11px] leading-5 text-slate-500">
              Prices and plan contents are proposals, not a live subscription offer. Final limits, taxes, and availability will be confirmed before launch.
            </motion.p>
          </div>
        </motion.section>

        <motion.section
          id="faq"
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="scroll-mt-16 border-t border-slate-200 bg-[#f7f8fc] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <motion.div variants={slideUp} initial="hidden" animate="visible" className="mx-auto max-w-2xl text-center">
              <SectionLabel>Frequently asked questions</SectionLabel>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Clear answers before you start.</h2>
            </motion.div>
            <motion.div variants={slideUp} initial="hidden" animate="visible" className="mt-10">
              <LandingFaq />
            </motion.div>
          </div>
        </motion.section>

        <motion.section
          id="founder"
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          className="scroll-mt-16 border-y border-slate-200 bg-white py-20 sm:py-24"
        >
          <div className="mx-auto grid max-w-5xl items-center gap-10 px-5 sm:px-8 md:grid-cols-[260px_1fr] md:gap-16">
            <motion.div variants={slideUp} initial="hidden" animate="visible" className="mx-auto w-full max-w-[240px]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-brand-100 bg-gradient-to-br from-brand-100 via-[#dceaff] to-[#f0e9ff] p-4 shadow-xl shadow-brand-900/10">
                <div className="absolute inset-4 rounded-[1.5rem] border border-white/70" />
                <div className="relative grid h-full place-items-center">
                  <div className="grid h-32 w-32 place-items-center rounded-full border-[6px] border-white/80 bg-brand-600 text-4xl font-semibold tracking-tight text-white shadow-xl shadow-brand-900/20">AM</div>
                  <div className="absolute bottom-4 rounded-full border border-white/80 bg-white/95 px-3.5 py-1.5 text-[10px] font-semibold text-slate-700 shadow-sm">
                    Founder &amp; Builder
                  </div>
                </div>
              </div>
            </motion.div>
            <motion.div variants={slideUp} initial="hidden" animate="visible">
              <SectionLabel>Meet the founder</SectionLabel>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Ahmad Mustafa</h2>
              <p className="mt-2 text-sm font-medium text-brand-700">Founder &amp; Builder, Salesora</p>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600">
                I’m building Salesora to help revenue teams connect the dots between their prospects, conversations, customer feedback, and pipeline decisions. The goal is practical: make the context easier to find and the reasoning easier to trust.
              </p>
              <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="mt-7 flex flex-wrap gap-3">
                <MotionLink {...hoverScale} href="mailto:ahmadmustafa.dev@gmail.com" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50">
                  <Icon name="ask" size={16} /> Email Ahmad
                </MotionLink>
                <MotionLink {...hoverScale} href="https://wa.me/923009532548" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50">
                  <Icon name="arrowRight" size={16} /> WhatsApp
                </MotionLink>
                <MotionLink {...hoverScale} href="https://www.linkedin.com/in/ahmadmustafa-dev" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50">
                  <Icon name="outreach" size={16} /> LinkedIn
                </MotionLink>
              </motion.div>
            </motion.div>
          </div>
        </motion.section>

        <motion.section
          variants={slideUp}
          initial="hidden"
          animate="visible"
          className="bg-slate-950 px-5 py-16 text-center text-white sm:px-8 sm:py-20"
        >
          <div className="mx-auto max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-300">See the workflow</p>
            <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">Bring your revenue signals into focus.</h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-300">Explore the interactive workspace today, or get in touch to discuss the early-access roadmap.</p>
            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <MotionLink {...hoverScale} href="/overview" className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-400">
                Launch interactive demo <Icon name="arrowRight" size={16} />
              </MotionLink>
              <MotionLink {...hoverScale} href="mailto:ahmadmustafa.dev@gmail.com?subject=Salesora%20early%20access" className="inline-flex items-center justify-center rounded-lg border border-slate-600 px-5 py-3 text-sm font-semibold text-white transition hover:border-slate-400 hover:bg-white/5">
                Contact the founder
              </MotionLink>
            </motion.div>
          </div>
        </motion.section>
      </main>

      <motion.footer
        variants={slideUp}
        initial="hidden"
        animate="visible"
        className="bg-slate-950 px-5 pb-8 text-slate-400 sm:px-8"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-4 border-t border-slate-800 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Salesora · Built by Ahmad Mustafa</p>
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/overview" className="hover:text-white">Demo workspace</Link>
            <Link href="/sign-in" className="hover:text-white">Live workspace</Link>
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <a href="mailto:ahmadmustafa.dev@gmail.com" className="hover:text-white">Email</a>
            <a href="https://wa.me/923009532548" target="_blank" rel="noreferrer" className="hover:text-white">WhatsApp</a>
            <a href="https://www.linkedin.com/in/ahmadmustafa-dev" target="_blank" rel="noreferrer" className="hover:text-white">LinkedIn</a>
          </motion.div>
        </div>
      </motion.footer>
    </motion.div>
  );
}
