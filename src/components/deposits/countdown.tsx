'use client'

import { useEffect, useState } from 'react'

export function Countdown({ target }: { target: string }) {
  const [remaining, setRemaining] = useState(0)

  useEffect(() => {
    const calc = () => {
      const diff = new Date(target).getTime() - Date.now()
      setRemaining(Math.max(0, diff))
    }
    calc()
    const id = setInterval(calc, 1000)
    return () => clearInterval(id)
  }, [target])

  if (remaining <= 0) return null

  const mins = Math.floor(remaining / 60000)
  const secs = Math.floor((remaining % 60000) / 1000)
  return (
    <span className="text-xs text-orange-600 font-medium tabular-nums">
      {mins}:{secs.toString().padStart(2, '0')} left
    </span>
  )
}