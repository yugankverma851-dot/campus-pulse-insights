export type StatusLevel = "ok" | "warn" | "alert" | "idle";

export type ZoneCategory = "study" | "dining" | "academic" | "sport" | "social" | "open";

/** A physical campus zone. Mirrors the future `buildings` + `occupancy` tables. */
export interface CampusZone {
  id: string;
  name: string;
  category: ZoneCategory;
  status: StatusLevel;
  statusLabel: string;
  /** 0-100 crowd/occupancy level. */
  activity: number;
  detail: string;
  reports: number;
  availability: string;
  /** Normalised 0-1 plan coordinates used by the map + 3D scene. */
  x: number;
  y: number;
  footprint: [number, number];
  height: number;
}

/** Raw student submission. Mirrors the future `reports` table. */
export interface CampusReport {
  id: string;
  zoneId: string;
  category: string;
  text: string;
  minutesAgo: number;
}

/** AI-clustered incident. Mirrors the future `incidents` table. */
export interface CampusIncident {
  id: string;
  zoneId: string;
  title: string;
  status: StatusLevel;
  state: "active" | "monitoring" | "resolved";
  relatedReports: number;
  confidence: number;
  priority: "high" | "medium" | "low";
}

/** Generated advisory. Mirrors the future `broadcasts` table. */
export interface AiAlert {
  id: string;
  message: string;
  severity: StatusLevel;
  issuedAgo: string;
}

export interface AskAnswer {
  question: string;
  headline: string;
  facts: { label: string; value: string }[];
  reason: string;
  alternatives: { name: string; note: string; activity: string }[];
}

export interface SimulationState {
  zoneId: string;
  status: StatusLevel;
  statusLabel: string;
  activity: number;
}

export interface SimulationScenario {
  id: string;
  name: string;
  alert: string;
  states: SimulationState[];
  recommendations: string[];
}
