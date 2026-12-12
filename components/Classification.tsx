import type { SimResult } from "@/lib/api";

export function Classification({ result }: { result: SimResult }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            <th>What-if</th>
            <th className="l">Driver</th>
            <th>Real</th>
            <th>Move</th>
            <th className="l">Result</th>
          </tr>
        </thead>
        <tbody>
          {result.classification.map((r) => {
            const move = r.real_position - r.sim_position;
            const me = r.code === result.driver;
            return (
              <tr key={r.code} style={me ? { color: "var(--accent)", fontWeight: 600 } : undefined}>
                <td>P{r.sim_position}</td>
                <td className="l">
                  {r.name} <span className="muted">{r.team}</span>
                </td>
                <td>P{r.real_position}</td>
                <td className={move > 0 ? "up" : move < 0 ? "down" : ""}>
                  {move > 0 ? `▲${move}` : move < 0 ? `▼${-move}` : "–"}
                </td>
                <td className="l muted">{r.status}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
