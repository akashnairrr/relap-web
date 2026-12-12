import { compoundColour, type Stint } from "@/lib/api";

export function StintBar({ stints, totalLaps }: { stints: Stint[]; totalLaps: number }) {
  return (
    <div className="stintbar" title={stints.map((s) => `${s.compound} laps ${s.start_lap}–${s.end_lap}`).join(", ")}>
      {stints.map((s, i) => (
        <div
          key={i}
          style={{
            width: `${((s.end_lap - s.start_lap + 1) / totalLaps) * 100}%`,
            background: compoundColour(s.compound),
          }}
        >
          {s.compound.charAt(0)}
        </div>
      ))}
    </div>
  );
}
