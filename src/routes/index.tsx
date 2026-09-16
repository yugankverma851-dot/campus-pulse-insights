import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

import { Navbar } from "@/components/Navbar";
import { CustomCursor } from "@/components/CustomCursor";
import { Counter } from "@/components/shared/Counter";
import { MagneticButton } from "@/components/shared/MagneticButton";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { StatusDot } from "@/components/shared/StatusDot";
import { CampusSceneFallback } from "@/components/campus-scene/CampusSceneFallback";
import { useFinePointer, useReducedMotion } from "@/hooks/use-motion-preferences";
import {
  aiAlerts,
  applyScenario,
  askAnswer,
  campusZones,
  clusteredReports,
  commandMetrics,
  detectedIncident,
  festSimulation,
  heroSignals,
  liveStats,
  problemStages,
  reportPipeline,
  statusToken,
} from "@/data/campus";
import type { CampusZone, StatusLevel } from "@/data/types";

const CampusScene = lazy(() => import("@/components/campus-scene/CampusScene"));

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const reduced = useReducedMotion();
  const fine = useFinePointer();
  const scrollRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

  useEffect(() => {
    const onScroll = () => {
      const max = document.body.scrollHeight - window.innerHeight;
      scrollRef.current = max > 0 ? window.scrollY / max : 0;
    };
    const onPointer = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {fine ? <CustomCursor /> : null}
      <Navbar />

      {/* ── Hero ── */}
      <section className="relative h-screen w-full overflow-hidden">
        <div className="absolute inset-0">
          {reduced || !fine ? (
            <CampusSceneFallback />
          ) : (
            <Suspense fallback={<CampusSceneFallback />}>
              <CampusScene
                scrollRef={scrollRef}
                pointerRef={pointerRef}
                reduced={reduced}
                quality={fine ? "high" : "low"}
              />
            </Suspense>
          )}
        </div>
        <motion.div
          style={{ opacity: heroOpacity }}
          className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center"
        >
          <Reveal>
            <p className="eyebrow">Real-Time Campus Intelligence</p>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="text-balance-tight mt-6 max-w-4xl text-[clamp(2.5rem,7vw,5.5rem)] font-semibold leading-[0.95]">
              Know your campus.
              <br />
              <span className="text-accent">Right now.</span>
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Every student signal — captured, located, and understood the moment
              it happens. One living picture of your campus.
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <MagneticButton variant="primary">Explore the campus</MagneticButton>
              <MagneticButton variant="outline">See how it works</MagneticButton>
            </div>
          </Reveal>
        </motion.div>

        {/* Floating status pins */}
        <div className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
          {heroSignals.map((sig, i) => {
            const zone = campusZones.find((z) => z.id === sig.zoneId);
            if (!zone) return null;
            const left = `${zone.x * 100}%`;
            const top = `${zone.y * 100}%`;
            return (
              <div
                key={sig.zoneId}
                className="absolute"
                style={{ left, top, transform: "translate(-50%, -50%)" }}
              >
                <div className="flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1.5 backdrop-blur-md">
                  <StatusDot status={sig.status} size={7} />
                  <span className="text-[11px] font-medium text-foreground/90">{sig.label}</span>
                  <span className="text-[11px] text-muted-foreground">· {sig.state}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2">
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="flex flex-col items-center gap-1 text-muted-foreground"
          >
            <span className="text-[10px] uppercase tracking-widest">Scroll</span>
            <div className="h-8 w-px bg-gradient-to-b from-muted-foreground to-transparent" />
          </motion.div>
        </div>
      </section>

      {/* ── Live Stats ── */}
      <section id="explore" className="relative border-t border-border py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading
            eyebrow="Live right now"
            title="The campus, in numbers"
            subtitle="A continuous pulse of student activity, reports, and resolution — updated in real time."
          />
          <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-4">
            {liveStats.map((stat) => (
              <div key={stat.id} className="bg-background p-8 md:p-10">
                <div className="text-[clamp(2.5rem,5vw,4rem)] font-semibold leading-none tabular-nums text-foreground">
                  <Counter value={stat.value} suffix={stat.suffix} />
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Problem ── */}
      <section className="relative border-t border-border py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading
            eyebrow="The problem"
            title="A campus is alive. Your information isn't."
            subtitle="Static timetables and scattered group chats can't keep up with a campus that changes every minute."
          />
          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {problemStages.map((stage, i) => (
              <Reveal key={stage.id} delay={i * 0.1}>
                <div className="h-full rounded-xl border border-border bg-surface p-6">
                  <div className="mb-4 flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">
                      0{i + 1}
                    </span>
                    <StatusDot
                      status={
                        stage.id === "live"
                          ? "ok"
                          : stage.id === "pulse"
                            ? "warn"
                            : "idle"
                      }
                      size={6}
                      pulse={stage.id === "live"}
                    />
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">{stage.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                    {stage.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Live Campus Map ── */}
      <section id="live-campus" className="relative border-t border-border py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading
            eyebrow="Live campus"
            title="Every zone, in real time"
            subtitle="Hover or tap a zone to see live activity, reports, and availability."
          />
          <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_360px]">
            <ZoneMap />
            <ZoneDetail />
          </div>
        </div>
      </section>

      {/* ── Report Flow ── */}
      <section id="how-it-works" className="relative border-t border-border py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading
            eyebrow="How it works"
            title="From a student report to a campus update"
            subtitle="Every submission flows through AI analysis, incident detection, and live broadcast — in seconds."
          />
          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {reportPipeline.map((step, i) => (
              <Reveal key={step.id} delay={i * 0.12}>
                <div className="relative h-full rounded-xl border border-border bg-surface p-6">
                  <div className="mb-3 flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 font-mono text-xs text-primary">
                      {i + 1}
                    </span>
                    {i < reportPipeline.length - 1 ? (
                      <span className="h-px flex-1 bg-gradient-to-r from-border to-transparent" />
                    ) : null}
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">{step.label}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                    {step.detail}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
          {/* Block 34 outage card */}
          <Reveal delay={0.4}>
            <div className="mt-6 flex items-center gap-4 rounded-xl border border-status-alert/30 bg-status-alert/5 p-5">
              <StatusDot status="alert" size={10} />
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">
                  Block 34 — Wi-Fi Outage
                </p>
                <p className="text-[13px] text-muted-foreground">
                  27 related reports · Floors 2–4 affected · Wired points unaffected
                </p>
              </div>
              <span className="rounded-full border border-status-alert/30 px-3 py-1 text-xs font-medium text-status-alert">
                Active
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── AI Intelligence ── */}
      <section id="intelligence" className="relative border-t border-border py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading
            eyebrow="AI intelligence"
            title="Four reports. One incident."
            subtitle="Campus Pulse clusters similar reports automatically — detecting incidents before anyone has to raise the alarm."
          />
          <div className="mt-14 grid items-center gap-8 lg:grid-cols-2">
            <div className="space-y-3">
              {clusteredReports.map((report, i) => (
                <Reveal key={report.id} delay={i * 0.08}>
                  <div className="flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3">
                    <span className="font-mono text-xs text-muted-foreground">
                      {report.minutesAgo}m
                    </span>
                    <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                      {report.category}
                    </span>
                    <span className="text-sm text-foreground/90">{report.text}</span>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.3}>
              <div className="rounded-2xl border border-border bg-surface p-8 glow-ring">
                <div className="flex items-center gap-2">
                  <StatusDot status="alert" size={10} />
                  <span className="eyebrow">Detected incident</span>
                </div>
                <h3 className="mt-4 text-xl font-semibold text-foreground">
                  {detectedIncident.title}
                </h3>
                <div className="mt-6 flex items-center gap-6">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      Confidence
                    </p>
                    <p className="mt-1 text-3xl font-semibold tabular-nums text-foreground">
                      {detectedIncident.confidence}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      Related reports
                    </p>
                    <p className="mt-1 text-3xl font-semibold tabular-nums text-foreground">
                      {detectedIncident.relatedReports}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      Priority
                    </p>
                    <p className="mt-1 text-lg font-semibold capitalize text-status-alert">
                      {detectedIncident.priority}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Ask Campus Pulse ── */}
      <section className="relative border-t border-border py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading
            eyebrow="Ask Campus Pulse"
            title="Where should I study right now?"
            subtitle="Natural-language recommendations powered by live campus intelligence."
          />
          <Reveal delay={0.1}>
            <div className="mt-14 mx-auto max-w-2xl">
              <div className="rounded-2xl border border-border bg-surface p-6 md:p-8">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm text-primary">
                    ?
                  </span>
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">{askAnswer.question}</p>
                  </div>
                </div>
                <div className="mt-6 rounded-xl border border-border bg-background p-5">
                  <div className="flex items-center gap-2">
                    <StatusDot status="ok" size={8} />
                    <p className="text-sm font-semibold text-foreground">
                      {askAnswer.headline}
                    </p>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-4">
                    {askAnswer.facts.map((fact) => (
                      <div key={fact.label}>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          {fact.label}
                        </p>
                        <p className="mt-1 text-sm font-medium text-foreground">
                          {fact.value}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
                    {askAnswer.reason}
                  </p>
                </div>
                <div className="mt-4 space-y-2">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    Alternatives
                  </p>
                  {askAnswer.alternatives.map((alt) => (
                    <div
                      key={alt.name}
                      className="flex items-center justify-between rounded-lg border border-border px-4 py-2.5"
                    >
                      <div>
                        <p className="text-sm font-medium text-foreground">{alt.name}</p>
                        <p className="text-[12px] text-muted-foreground">{alt.note}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{alt.activity}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Command Center ── */}
      <section id="about" className="relative border-t border-border py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading
            eyebrow="Command center"
            title="The admin view"
            subtitle="Live incident counters, campus status, and AI alerts — all in one dashboard."
          />
          <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
            <div className="grid grid-cols-2 gap-4">
              {commandMetrics.map((metric) => (
                <div key={metric.id} className="rounded-xl border border-border bg-surface p-6">
                  <StatusDot status={metric.tone as StatusLevel} size={7} />
                  <p className="mt-4 text-3xl font-semibold tabular-nums text-foreground">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-[13px] text-muted-foreground">{metric.label}</p>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-border bg-surface p-6">
              <p className="eyebrow">AI Alerts</p>
              <div className="mt-4 space-y-3">
                {aiAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="flex items-start gap-3 rounded-lg border border-border bg-background px-4 py-3"
                  >
                    <StatusDot status={alert.severity as StatusLevel} size={8} />
                    <div className="flex-1">
                      <p className="text-sm text-foreground">{alert.message}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {alert.issuedAgo}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Simulation ── */}
      <SimulationSection />

      {/* ── Final CTA + Footer ── */}
      <section className="relative h-[60vh] min-h-[400px] w-full overflow-hidden border-t border-border">
        <div className="absolute inset-0">
          {reduced || !fine ? (
            <CampusSceneFallback animated={false} />
          ) : (
            <Suspense fallback={<CampusSceneFallback animated={false} />}>
              <CampusScene
                scrollRef={scrollRef}
                pointerRef={pointerRef}
                reduced={reduced}
                quality="low"
              />
            </Suspense>
          )}
        </div>
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <Reveal>
            <h2 className="text-balance-tight text-[clamp(2rem,5vw,4rem)] font-semibold leading-[1.05]">
              See your campus
              <br />
              <span className="text-accent">come alive.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-8">
              <MagneticButton variant="primary">Enter Campus</MagneticButton>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="border-t border-border py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 md:flex-row md:px-8">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inset-0 rounded-full bg-accent" />
              <span className="live-ring absolute inset-0 rounded-full bg-accent opacity-60" />
            </span>
            <span className="text-[13px] font-semibold tracking-[-0.01em]">Campus Pulse</span>
          </div>
          <p className="text-[12px] text-muted-foreground">
            Built for Code Heist Hackathon · 2026
          </p>
        </div>
      </footer>
    </div>
  );
}

/* ── Zone Map (interactive) ── */
function ZoneMap() {
  const [hovered, setHovered] = useState<string | null>(null);
  const links: [string, string][] = [
    ["library", "main-mess"],
    ["main-mess", "block-32"],
    ["block-32", "block-34"],
    ["library", "student-centre"],
    ["student-centre", "main-ground"],
    ["main-ground", "block-34"],
    ["sports-complex", "student-centre"],
    ["sports-complex", "library"],
  ];
  const byId = (id: string) => campusZones.find((z) => z.id === id)!;
  const px = (v: number) => v * 100;

  return (
    <div
      className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-surface"
      data-cursor="scene"
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <radialGradient id="map-glow" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#1d3a63" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#0b0e14" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100" height="100" fill="#0c1017" />
        <rect width="100" height="100" fill="url(#map-glow)" />
        {Array.from({ length: 11 }).map((_, i) => (
          <g key={`g-${i}`}>
            <line x1={i * 10} y1="0" x2={i * 10} y2="100" stroke="#16202f" strokeWidth="0.2" />
            <line x1="0" y1={i * 10} x2="100" y2={i * 10} stroke="#16202f" strokeWidth="0.2" />
          </g>
        ))}
        {links.map(([a, b], i) => {
          const za = byId(a);
          const zb = byId(b);
          return (
            <line
              key={i}
              x1={px(za.x)}
              y1={px(za.y)}
              x2={px(zb.x)}
              y2={px(zb.y)}
              stroke="#3f6fa3"
              strokeOpacity="0.4"
              strokeWidth="0.35"
            />
          );
        })}
        {campusZones.map((zone) => {
          const color = statusToken[zone.status].color;
          const w = zone.footprint[0] * 1.8;
          const h = zone.footprint[1] * 1.8;
          const isHovered = hovered === zone.id;
          return (
            <g
              key={zone.id}
              onMouseEnter={() => setHovered(zone.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => setHovered(zone.id)}
              style={{ cursor: "pointer" }}
            >
              <rect
                x={px(zone.x) - w / 2}
                y={px(zone.y) - h / 2}
                width={w}
                height={h}
                rx="1"
                fill={isHovered ? "#1d2839" : "#151c28"}
                stroke={color}
                strokeOpacity={isHovered ? 0.8 : 0.5}
                strokeWidth="0.3"
              />
              <circle cx={px(zone.x)} cy={px(zone.y)} r="0.9" fill={color}>
                <animate
                  attributeName="opacity"
                  values="1;0.35;1"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              </circle>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function ZoneDetail() {
  const [selected, setSelected] = useState<string | null>(null);
  const zone = campusZones.find((z) => z.id === selected) ?? campusZones[0]!;

  return (
    <div className="flex flex-col gap-3">
      {campusZones.map((z) => {
        const isSel = (selected ?? campusZones[0]!.id) === z.id;
        return (
          <button
            key={z.id}
            onClick={() => setSelected(z.id)}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
              isSel
                ? "border-border-strong bg-surface-raised"
                : "border-border bg-surface hover:bg-surface-raised"
            }`}
          >
            <StatusDot status={z.status} size={8} />
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">{z.name}</p>
              <p className="text-[12px] text-muted-foreground">{z.statusLabel}</p>
            </div>
            <span className="text-xs tabular-nums text-muted-foreground">{z.activity}%</span>
          </button>
        );
      })}
      {zone ? (
        <div className="mt-2 rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2">
            <StatusDot status={zone.status} size={8} />
            <p className="text-sm font-semibold text-foreground">{zone.name}</p>
          </div>
          <p className="mt-2 text-[13px] text-muted-foreground">{zone.detail}</p>
          <div className="mt-3 flex items-center justify-between text-[12px]">
            <span className="text-muted-foreground">{zone.availability}</span>
            <span className="text-muted-foreground">{zone.reports} reports</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ── Simulation ── */
function SimulationSection() {
  const [active, setActive] = useState(false);
  const zones = applyScenario(campusZones, active ? festSimulation : null);

  return (
    <section className="relative border-t border-border py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          eyebrow="Simulation"
          title="Simulate Campus Fest"
          subtitle="Watch the campus respond to a large event in real time — and see AI recommendations appear automatically."
        />
        <div className="mt-10 flex flex-wrap gap-3">
          <MagneticButton
            variant={active ? "outline" : "primary"}
            onClick={() => setActive(true)}
          >
            Simulate Campus Fest
          </MagneticButton>
          <MagneticButton
            variant="ghost"
            onClick={() => setActive(false)}
          >
            Reset
          </MagneticButton>
        </div>

        {active ? (
          <Reveal>
            <div className="mt-6 flex items-center gap-3 rounded-xl border border-status-alert/30 bg-status-alert/5 p-4">
              <StatusDot status="alert" size={9} />
              <p className="text-sm text-foreground">{festSimulation.alert}</p>
            </div>
          </Reveal>
        ) : null}

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {zones.map((zone, i) => (
            <Reveal key={zone.id} delay={i * 0.06}>
              <div className="rounded-xl border border-border bg-surface p-5">
                <div className="flex items-center justify-between">
                  <StatusDot status={zone.status} size={8} />
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {zone.activity}%
                  </span>
                </div>
                <p className="mt-3 text-sm font-medium text-foreground">{zone.name}</p>
                <p className="mt-1 text-[12px] text-muted-foreground">{zone.statusLabel}</p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${zone.activity}%`,
                      backgroundColor: statusToken[zone.status].color,
                    }}
                  />
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {active ? (
          <Reveal delay={0.3}>
            <div className="mt-6 rounded-xl border border-border bg-surface p-5">
              <p className="eyebrow">AI Recommendations</p>
              <ul className="mt-3 space-y-2">
                {festSimulation.recommendations.map((rec) => (
                  <li key={rec} className="flex items-center gap-2 text-sm text-foreground">
                    <span className="text-accent">→</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
