import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

// The picture shown when someone shares a ReLap link. Built once at build time from the wordmark.
export const alt = "ReLap: change one call, see the race again"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function OpenGraphImage() {
  const wordmark = await readFile(join(process.cwd(), "public", "relap-wordmark.svg"))
  const src = `data:image/svg+xml;base64,${wordmark.toString("base64")}`

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 96px",
        background: "#0e1116",
        color: "#e6e8eb",
      }}
    >
      <img src={src} width={561} height={162} alt="" />
      <div style={{ marginTop: 48, fontSize: 60 }}>Change one call. See the race again.</div>
      <div style={{ marginTop: 20, fontSize: 32, color: "#a3acb6" }}>
        Pit stop and tyre what-ifs. An unofficial fan project.
      </div>
    </div>,
    size
  )
}
