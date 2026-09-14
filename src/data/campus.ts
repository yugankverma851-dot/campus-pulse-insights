import type {
  AiAlert,
  AskAnswer,
  CampusIncident,
  CampusReport,
  CampusZone,
  SimulationScenario,
  StatusLevel,
} from "./types";

/**
 * Single source of truth for campus mock data.
 * Every accessor below is async-shaped-friendly so it can be swapped for a
 * real data service without changing any component.
 */

export const campusZones: CampusZone[] = [
  {
    id: "library",
    name: "Library",
    category: "study",
    status: "ok",
    statusLabel: "Quiet",
    activity: 32,
    detail: "32% occupied · Floor 3 near empty",
    reports: 2,
    availability: "180 of 265 seats free",
    x: 0.22,
    y: 0.3,
    footprint: [3.4, 2.6],
    height: 3.2,
  },
  {
    id: "main-mess",
    name: "Main Mess",
    category: "dining",
    status: "warn",
    statusLabel: "Busy",
    activity: 84,
    detail: "15 min estimated wait",
    reports: 9,
    availability: "Peak until 13:40",
    x: 0.52,
    y: 0.2,
    footprint: [3.8, 2.2],
    height: 2.2,
  },
  {
    id: "block-32",
    name: "Block 32",
    category: "academic",
    status: "ok",
    statusLabel: "Normal",
    activity: 46,
    detail: "All lecture halls operating",
    reports: 1,
    availability: "4 rooms free until 15:00",
    x: 0.74,
    y: 0.34,
    footprint: [2.6, 2.6],
    height: 4.4,
  },
  {
    id: "block-34",
    name: "Block 34",
    category: "academic",
    status: "alert",
    statusLabel: "Network issue",
    activity: 61,
    detail: "Wi-Fi outage across floors 2–4",
    reports: 27,
    availability: "Wired points unaffected",
    x: 0.83,
    y: 0.62,
    footprint: [2.6, 2.8],
    height: 4.8,
  },
  {
    id: "sports-complex",
    name: "Sports Complex",
    category: "sport",
    status: "ok",
    statusLabel: "Available",
    activity: 24,
    detail: "8 active users · courts open",
    reports: 0,
    availability: "Court 2 & 3 free",
    x: 0.16,
    y: 0.72,
    footprint: [4.2, 3],
    height: 2,
  },
  {
    id: "student-centre",
    name: "Student Centre",
    category: "social",
    status: "warn",
    statusLabel: "Filling up",
    activity: 68,
    detail: "Club fair setup in progress",
    reports: 4,
    availability: "Lounge at 70% capacity",
    x: 0.45,
    y: 0.58,
    footprint: [3, 2.4],
    height: 2.8,
  },
  {
    id: "main-ground",
    name: "Main Ground",
    category: "open",
    status: "ok",
    statusLabel: "Open",
    activity: 38,
    detail: "Evening fest rigging underway",
    reports: 3,
    availability: "Open access",
    x: 0.6,
    y: 0.84,
    footprint: [5, 3.2],
    height: 0.5,
  },
];

export const heroSignals = [
  { zoneId: "library", label: "Library", state: "Quiet", status: "ok" as StatusLevel },
  { zoneId: "main-mess", label: "Main Mess", state: "Busy", status: "warn" as StatusLevel },
  {
    zoneId: "block-34",
    label: "Block 34",
    state: "Network issue",
    status: "alert" as StatusLevel,
  },
  {
    zoneId: "sports-complex",
    label: "Sports Complex",
    state: "Available",
    status: "ok" as StatusLevel,
  },
];

export const liveStats = [
  { id: "students", value: 2481, suffix: "", label: "students active" },
  { id: "reports", value: 147, suffix: "", label: "reports today" },
  { id: "zones", value: 32, suffix: "", label: "live zones" },
  { id: "resolved", value: 94, suffix: "%", label: "issues resolved" },
];

export const clusteredReports: CampusReport[] = [
  { id: "r-1", zoneId: "block-34", category: "Network", text: "Wi-Fi down", minutesAgo: 11 },
  {
    id: "r-2",
    zoneId: "block-34",
    category: "Network",
    text: "Internet not working",
    minutesAgo: 9,
  },
  {
    id: "r-3",
    zoneId: "block-34",
    category: "Network",
    text: "No network in Block 34",
    minutesAgo: 6,
  },
  { id: "r-4", zoneId: "block-34", category: "Network", text: "Network dead", minutesAgo: 3 },
];

export const detectedIncident: CampusIncident = {
  id: "inc-341",
  zoneId: "block-34",
  title: "Block 34 Network Outage",
  status: "alert",
  state: "active",
  relatedReports: 27,
  confidence: 94,
  priority: "high",
};

export const reportPipeline = [
  {
    id: "submit",
    label: "Student report",
    detail: "Network · Block 34 · “Wi-Fi isn't working.”",
  },
  { id: "analyse", label: "AI analysis", detail: "Intent, location and category extracted" },
  { id: "detect", label: "Incident detection", detail: "Matched against 26 similar reports" },
  { id: "update", label: "Campus update", detail: "Zone state pushed live to every student" },
];

export const commandMetrics = [
  { id: "active", label: "Active incidents", value: "08", tone: "alert" as StatusLevel },
  { id: "priority", label: "High priority", value: "03", tone: "warn" as StatusLevel },
  { id: "today", label: "Reports today", value: "147", tone: "idle" as StatusLevel },
  { id: "resolved", label: "Resolved", value: "92%", tone: "ok" as StatusLevel },
];

export const aiAlerts: AiAlert[] = [
  {
    id: "a-1",
    message: "Network reports increased 240% above normal.",
    severity: "alert",
    issuedAgo: "2 min ago",
  },
  {
    id: "a-2",
    message: "Main Mess congestion expected in 18 minutes.",
    severity: "warn",
    issuedAgo: "6 min ago",
  },
  {
    id: "a-3",
    message: "Library Floor 3 currently has lowest activity.",
    severity: "ok",
    issuedAgo: "11 min ago",
  },
];

export const askAnswer: AskAnswer = {
  question: "Where should I study right now?",
  headline: "Library — Floor 3",
  facts: [
    { label: "Current activity", value: "Low" },
    { label: "Estimated availability", value: "68%" },
    { label: "Walk time", value: "4 min" },
  ],
  reason: "Lowest reported crowd level among available study spaces.",
  alternatives: [
    { name: "Block 32 — Reading Room", note: "Quiet, closes 20:00", activity: "Moderate" },
    { name: "Student Centre — Mezzanine", note: "Club fair setup nearby", activity: "Rising" },
    { name: "Sports Complex — Study Bay", note: "Open, few power outlets", activity: "Low" },
  ],
};

export const festSimulation: SimulationScenario = {
  id: "campus-fest",
  name: "Campus Fest",
  alert: "Large crowd concentration detected around Main Ground.",
  states: [
    { zoneId: "main-ground", status: "alert", statusLabel: "High crowd", activity: 96 },
    { zoneId: "student-centre", status: "alert", statusLabel: "High crowd", activity: 91 },
    { zoneId: "main-mess", status: "warn", statusLabel: "Moderate", activity: 72 },
    { zoneId: "library", status: "ok", statusLabel: "Low", activity: 18 },
  ],
  recommendations: [
    "Redirect traffic through North Gate",
    "Open additional parking at Sector C",
    "Broadcast crowd advisory to all students",
  ],
};

export const problemStages = [
  {
    id: "static",
    title: "Static campus",
    body: "Timetables, notice boards and PDFs describe a campus that stopped changing hours ago.",
  },
  {
    id: "scattered",
    title: "Scattered information",
    body: "The truth lives in group chats, corridor rumours and complaint forms nobody reads.",
  },
  {
    id: "pulse",
    title: "Campus Pulse",
    body: "Every student signal is captured, located and understood the moment it happens.",
  },
  {
    id: "live",
    title: "Live intelligence",
    body: "One state of the campus, updated continuously, usable by students and administrators.",
  },
];

export const navLinks = [
  { label: "Explore", href: "#explore" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Intelligence", href: "#intelligence" },
  { label: "Live Campus", href: "#live-campus" },
  { label: "About", href: "#about" },
];

/* ---- service accessors (swap these for real fetches later) ---- */

export function getZones(): CampusZone[] {
  return campusZones;
}

export function getZone(id: string): CampusZone | undefined {
  return campusZones.find((zone) => zone.id === id);
}

export function applyScenario(
  zones: CampusZone[],
  scenario: SimulationScenario | null,
): CampusZone[] {
  if (!scenario) return zones;
  return zones.map((zone) => {
    const override = scenario.states.find((state) => state.zoneId === zone.id);
    return override ? { ...zone, ...override } : zone;
  });
}

export const statusToken: Record<StatusLevel, { color: string; label: string }> = {
  ok: { color: "var(--color-status-ok)", label: "Nominal" },
  warn: { color: "var(--color-status-warn)", label: "Elevated" },
  alert: { color: "var(--color-status-alert)", label: "Critical" },
  idle: { color: "var(--color-status-idle)", label: "Idle" },
};
