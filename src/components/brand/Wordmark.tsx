import Image from "next/image"

export function Wordmark({ height = 28 }: { height?: number }) {
  return (
    <Image
      src="/relap-wordmark.svg"
      alt="ReLap"
      width={Math.round((height * 374) / 108)}
      height={height}
      priority
      style={{ display: "block" }}
    />
  )
}
