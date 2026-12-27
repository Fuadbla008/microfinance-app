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
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // session refresh
  const { data: { user } } = await supabase.auth.getUser()

  // protect dashboard routes
  const path = request.nextUrl.pathname
  const isAuthRoute = path.startsWith('/login') || path.startsWith('/signup')
  const isDashboard = path.startsWith('/dashboard') || 
                      path.startsWith('/deposits') ||
                      path.startsWith('/loans') ||
                      path.startsWith('/advances') ||
                      path.startsWith('/expenses') ||
                      path.startsWith('/profits') ||
                      path.startsWith('/notices') ||
                      path.startsWith('/members') ||
                      path.startsWith('/approvals') ||
                      path.startsWith('/settings') ||
                      path.startsWith('/reports') ||
                      path.startsWith('/history')

  if (!user && isDashboard) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (user && isAuthRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}