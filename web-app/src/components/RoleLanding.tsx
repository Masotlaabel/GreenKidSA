'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth, type User } from '@/context/AuthContext'
import { getDashboardPath } from '@/lib/navigation'

export default function RoleLanding() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const previous = useRef<User | null | undefined>(undefined)

  useEffect(() => {
    if (loading) return
    // Redirect only after a successful sign-in, preserving direct links on reload.
    if (previous.current === null && user) router.push(getDashboardPath(user.role))
    if (previous.current && !user && ['/dashboard', '/driver', '/admin', '/sorter', '/my-requests', '/settings'].includes(pathname)) router.replace('/')
    previous.current = user
  }, [user, loading, router, pathname])

  return null
}
