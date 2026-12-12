"use client";

import { compoundColour, titleCase, type Stint } from "@/lib/api";

type Props = {
  stints: Stint[];
  laps: number;
  compounds: string[];
  compoundsRun: string[];
  onChange: (s: Stint[]) => void;
};

/** Each stint has a compound and the lap it ends on (its pit lap). The last stint runs to the flag. */
export function StrategyEditor({ stints, laps, compounds, compoundsRun, onChange }: Props) {
  const setCompound = (i: number, compound: string) =>
    onChange(stints.map((s, j) => (j === i ? { ...s, compound } : s)));

  const setPitLap = (i: number, lap: number) => {
    const next = stints.map((s) => ({ ...s }));
    const min = next[i].start_lap;
    const max = next[i + 1].end_lap - 1;
    const v = Math.max(min, Math.min(max, Math.round(lap)));
    next[i].end_lap = v;
    next[i + 1].start_lap = v + 1;
    onChange(next);
  };

  const addStop = () => {
    const last = stints[stints.length - 1];
    const span = last.end_lap - last.start_lap + 1;
    if (span < 4) return;
    const split = last.start_lap + Math.floor(span / 2) - 1;
    const other = compounds.find((c) => c !== last.compound) ?? last.compound;
    onChange([
      ...stints.slice(0, -1),
      { compound: last.compound, start_lap: last.start_lap, end_lap: split },
      { compound: other, start_lap: split + 1, end_lap: laps },
    ]);
  };

  const removeStop = (i: number) => {
    if (stints.length < 2) return;
    // Remove stint i's stop by merging it into the next stint.
    const next = stints.map((s) => ({ ...s }));
    next[i + 1].start_lap = next[i].start_lap;
    next.splice(i, 1);
    onChange(next);
  };

  return (
    <div>
      {stints.map((s, i) => {
        const last = i === stints.length - 1;
        return (
          <div className="stint-row" key={i}>
            <span className="dot" style={{ background: compoundColour(s.compound) }} />
            <select value={s.compound} onChange={(e) => setCompound(i, e.target.value)} aria-label={`Stint ${i + 1} compound`}>
              {compounds.map((c) => (
                <option key={c} value={c}>
                  {titleCase(c)}
                  {compoundsRun.includes(c) ? "" : " (field data)"}
                </option>
              ))}
            </select>
            <div className="row small">
              <span className="muted">Laps {s.start_lap}–</span>
              {last ? (
                <span>{s.end_lap} (flag)</span>
              ) : (
                <>
                  <input
                    type="number"
                    value={s.end_lap}
                    min={s.start_lap}
                    max={stints[i + 1].end_lap - 1}
                    onChange={(e) => setPitLap(i, Number(e.target.value))}
                    aria-label={`Stint ${i + 1} pit lap`}
                  />
                  <span className="muted">pit lap</span>
                </>
              )}
            </div>
            {!last ? (
              <button className="btn small" onClick={() => removeStop(i)} title="Remove this stop">
                Remove stop
              </button>
            ) : (
              <span />
            )}
          </div>
        );
      })}
      <div className="row" style={{ marginTop: 10 }}>
        <button className="btn" onClick={addStop} disabled={stints.length >= 5}>
          Add a stop
        </button>
      </div>
    </div>
  );
}
