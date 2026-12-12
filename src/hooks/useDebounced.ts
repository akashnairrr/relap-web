import { useEffect, useState } from "react"

/** The value, once it has stopped changing for `ms`. Keeps a drag from sending a request on every pixel. */
export function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return v
}
