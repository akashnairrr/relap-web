import Image from "next/image"

export function Wordmark({ height = 30 }: { height?: number }) {
  return (
    <Image
      src="/relap-wordmark.svg"
      alt="ReLap"
      width={Math.round((height * 374) / 108)}
      height={height}
      className="wordmark"
      priority
    />
  )
}
