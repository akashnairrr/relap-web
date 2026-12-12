export type Stint = { compound: string; start_lap: number; end_lap: number; start_age?: number };

export type RaceSummary = {
  season: number;
  round: number;
  event_name: string;
  country: string | null;
  location: string | null;
  race_date: string | null;
  is_demo: boolean;
  available: boolean;
  within_one: number | null;
  drivers: number | null;
};

export type Driver = {
  code: string;
  name: string;
  team: string;
  grid: number | null;
  official_position: number | null;
  status: string;
  laps: number;
  real_stints: Stint[];
  compounds_run: string[];
};

export type RaceDetail = {
  season: number;
  round: number;
  event_name: string;
  circuit: string;
  total_laps: number;
  is_demo: boolean;
  compounds: string[];
  drivers: Driver[];
  model: {
    pit_loss: number;
    sc_pit_factor: number;
    overtake_threshold: number;
    deg_per_lap: Record<string, number>;
    compound_offset: Record<string, number>;
    clean_lap_error: number;
  };
};

export type LapRow = {
  lap: number;
  status: string;
  real_lap_time: number;
  sim_lap_time: number;
  diff: number;
  real_compound: string | null;
  real_tyre_age: number | null;
  sim_compound: string;
  sim_tyre_age: number;
  real_pit: "in" | "out" | null;
  sim_pit: "in" | "out" | null;
  held_by: string | null;
  real_position: number | null;
  sim_position: number | null;
  gap_to_real: number;
  real_gap_ahead: number | null;
  sim_gap_ahead: number | null;
  real_gap_behind: number | null;
  sim_gap_behind: number | null;
};

export type SimResult = {
  driver: string;
  driver_name: string;
  real_stints: Stint[];
  sim_stints: Stint[];
  unchanged: boolean;
  final: { real_position: number; sim_position: number; official_position: number | null; time_delta: number; laps: number };
  effects: { tyres: number; pit_stops: number; traffic: number; safety_car: number };
  held: { lap: number; driver: string; loss: number }[];
  passes: { lap: number; driver: string }[];
  laps: LapRow[];
  positions: Record<string, { real: (number | null)[]; sim: (number | null)[] }>;
  classification: {
    code: string;
    name: string;
    team: string;
    laps: number;
    status: string;
    official_position: number | null;
    real_position: number;
    sim_position: number;
  }[];
  summary: string;
  confidence: { level: "low" | "medium" | "high"; notes: string[] };
};

async function get<T>(path: string): Promise<T> {
  const res = await fetch(path, { cache: "no-store" });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.detail ?? `Request failed (${res.status})`);
  return res.json();
}

export const api = {
  seasons: () => get<{ seasons: number[]; demo: boolean; note: string }>("/api/seasons"),
  races: (season: number) => get<{ races: RaceSummary[]; note: string }>(`/api/races?season=${season}`),
  race: (season: number, round: number) => get<RaceDetail>(`/api/races/${season}/${round}`),
  simulate: async (season: number, round: number, driver: string, stints: Stint[]): Promise<SimResult> => {
    const res = await fetch(`/api/races/${season}/${round}/simulate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ driver, stints: stints.map(({ compound, start_lap, end_lap }) => ({ compound, start_lap, end_lap })) }),
    });
    if (!res.ok) throw new Error((await res.json().catch(() => null))?.detail ?? `Request failed (${res.status})`);
    return res.json();
  },
};

export const COMPOUND_COLOURS: Record<string, string> = {
  HYPERSOFT: "#f6a6c8",
  ULTRASOFT: "#a64dff",
  SUPERSOFT: "#e8382d",
  SOFT: "#e8382d",
  MEDIUM: "#f5c518",
  HARD: "#e9e9e9",
  SUPERHARD: "#ff8c1a",
};

export function compoundColour(c: string | null | undefined) {
  return (c && COMPOUND_COLOURS[c]) || "#8a8f98";
}

export function titleCase(s: string) {
  return s.charAt(0) + s.slice(1).toLowerCase();
}
