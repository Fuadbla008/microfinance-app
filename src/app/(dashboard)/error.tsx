'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Dashboard error:', error)
  }, [error])

  return (
    <div className="space-y-4 py-12">
      <div>
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="text-muted-foreground mt-2">
          An unexpected error occurred in this section.
        </p>
      </div>
      <div className="bg-destructive/10 text-destructive p-3 rounded text-sm font-mono">
        {error.message}
      </div>
      <Button onClick={reset}>Try again</Button>
    </div>
  )
}