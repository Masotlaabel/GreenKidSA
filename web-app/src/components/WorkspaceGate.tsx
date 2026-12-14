'use client'

import { usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { openSignIn } from '@/lib/navigation'
import PageHero from '@/components/PageHero'
import { Button } from '@/components/ui/button'
import { LogIn, Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'

const signedInPages = new Set(['/dashboard', '/driver', '/admin', '/sorter', '/my-requests', '/settings', '/request-collection', '/rewards', '/collect', '/verify', '/report'])

export default function WorkspaceGate({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { user, loading } = useAuth()
  if (!signedInPages.has(pathname)) return children
  if (loading) return <div className="workspace-loading" role="status"><Loader2 className="h-6 w-6 animate-spin" /><span>Opening your workspace…</span></div>
  if (user) return children
  return (
    <div className="app-page">
      <PageHero eyebrow="YOUR GREENKIDSA WORKSPACE" title="Your next step starts here." accent="Sign in to continue." description="Use your existing GreenKidSA account to open your workspace, submit a collection request or access your account's tools.">
        <Button className="app-primary" onClick={openSignIn}><LogIn className="h-4 w-4 mr-2" />Sign In</Button>
      </PageHero>
    </div>
  )
}
