import { requireAuth } from '@/lib/auth/guards'
import { Sidebar } from '@/components/layout/sidebar'
import { Topbar } from '@/components/layout/topbar'
import { Toaster } from 'sonner'

// Auth is read per-request (cookies) in this layout, so dashboard routes
// cannot produce a static shell. Allow blocking navigation here.
export const instant = false

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const profile = await requireAuth()

  return (
    <div className="min-h-screen flex">
      <Sidebar profile={profile} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar profile={profile} />
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
      <Toaster position="top-right" />
    </div>
  )
}