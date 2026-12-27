import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const path = request.nextUrl.pathname
  const isAuthRoute = path === '/login' || path === '/signup'
  const isPendingRoute = path === '/pending'
  const isApiRoute = path.startsWith('/api')
  const isRootRoute = path === '/'

  // API routes bypass auth
  if (isApiRoute) return supabaseResponse

  // ---------- Not logged in ----------
  if (!user) {
    if (isAuthRoute || isPendingRoute || isRootRoute) {
      return supabaseResponse
    }
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // ---------- Logged in — fetch profile ----------
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('status, role')
    .eq('id', user.id)
    .maybeSingle()

  // LOG every request for debugging — REMOVE THIS LINE LATER
  console.log(`[MW] ${path} | user=${user.email} | status=${profile?.status ?? 'NULL'} | err=${profileError?.message ?? '-'}`)

  // No profile → redirect to login with reason (avoid loop)
  if (!profile) {
    if (isAuthRoute) return supabaseResponse
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('reason', 'no-profile')
    return NextResponse.redirect(url)
  }

  const status = profile.status

  // Active → allow dashboard, redirect auth/pending → dashboard
  if (status === 'active') {
    if (isAuthRoute || isPendingRoute || isRootRoute) {
      const url = request.nextUrl.clone()
      url.pathname = '/dashboard'
      return NextResponse.redirect(url)
    }
    return supabaseResponse
  }

  // Pending / rejected / exited → only /pending allowed
  if (status === 'pending' || status === 'rejected' || status === 'exited') {
    if (!isPendingRoute) {
      const url = request.nextUrl.clone()
      url.pathname = '/pending'
      return NextResponse.redirect(url)
    }
    return supabaseResponse
  }

  // Fallback
  if (isAuthRoute || isRootRoute) return supabaseResponse
  const url = request.nextUrl.clone()
  url.pathname = '/login'
  return NextResponse.redirect(url)
}