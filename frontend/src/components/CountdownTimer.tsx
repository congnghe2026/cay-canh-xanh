import { useEffect, useState } from 'react'

interface CountdownTimerProps {
  endDate: string
  className?: string
}

export function CountdownTimer({ endDate, className = '' }: CountdownTimerProps) {
  const [diff, setDiff] = useState<{ d: number; h: number; m: number; s: number } | null>(null)

  useEffect(() => {
    const end = new Date(endDate).getTime()
    const tick = () => {
      const now = Date.now()
      if (now >= end) {
        setDiff({ d: 0, h: 0, m: 0, s: 0 })
        return
      }
      const s = Math.floor((end - now) / 1000)
      setDiff({
        d: Math.floor(s / 86400),
        h: Math.floor((s % 86400) / 3600),
        m: Math.floor((s % 3600) / 60),
        s: s % 60,
      })
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [endDate])

  if (!diff) return null
  if (diff.d === 0 && diff.h === 0 && diff.m === 0 && diff.s === 0) return null

  return (
    <div className={`flex items-center gap-1.5 text-sm font-bold ${className}`}>
      {diff.d > 0 && (
        <span className="rounded-md bg-secondary px-2 py-0.5 text-white shadow-md">
          {diff.d}d
        </span>
      )}
      <span className="rounded-md bg-white/95 px-2 py-0.5 text-bg-dark shadow-md">
        {String(diff.h).padStart(2, '0')}
      </span>
      <span className="font-bold text-white drop-shadow-md">:</span>
      <span className="rounded-md bg-white/95 px-2 py-0.5 text-bg-dark shadow-md">
        {String(diff.m).padStart(2, '0')}
      </span>
      <span className="font-bold text-white drop-shadow-md">:</span>
      <span className="rounded-md bg-white/95 px-2 py-0.5 text-bg-dark shadow-md">
        {String(diff.s).padStart(2, '0')}
      </span>
    </div>
  )
}
