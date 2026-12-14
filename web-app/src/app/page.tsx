"use client"

import Link from 'next/link'
import { ArrowRight, MapPin, Coins, Medal, LogIn } from 'lucide-react'
import PageHero from '@/components/PageHero'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import { getDashboardPath, getWorkspaceLabel, openSignIn } from '@/lib/navigation'

const tools = [
  { title: 'Report Waste', text: 'Choose a waste type, add your location and photos, and send a collection request.', href: '/request-collection', icon: MapPin, action: 'Request a collection' },
  { title: 'Rewards', text: 'See your points, reward options and transaction history.', href: '/rewards', icon: Coins, action: 'Explore rewards' },
  { title: 'Leaderboard', text: 'Explore the contributions recorded in the GreenKidSA rewards system.', href: '/leaderboard', icon: Medal, action: 'View leaderboard' },
]

export default function AppOverview() {
  const { user } = useAuth()
  return (
    <div className="app-page app-overview">
      <PageHero eyebrow="GREENKIDSA · APP OVERVIEW" title="Waste managed." accent="Value recovered." description="Your starting point for collection requests, rewards and community contributions. Sign in to open the workspace linked to your account." image={{ src: '/brand/cleanup-hero-enhanced.webp', alt: 'GreenKidSA and community partners at a clean-up drive', caption: 'Working together for cleaner communities.' }}>
        {user ? <Button asChild className="app-primary"><Link href={getDashboardPath(user.role)}>{getWorkspaceLabel(user.role)}<ArrowRight className="h-4 w-4 ml-2" /></Link></Button> : <Button onClick={openSignIn} className="app-primary"><LogIn className="h-4 w-4 mr-2" />Sign In to Your Workspace</Button>}
        <Link href="/about" className="glass-link">About the App<ArrowRight className="h-4 w-4" /></Link>
      </PageHero>
      <section className="content-section" aria-labelledby="tools-heading">
        <div className="section-heading"><div><p className="section-kicker">YOUR APP TOOLS</p><h2 id="tools-heading">Small actions. Lasting impact.</h2></div><p>Explore the tools below. Your personal dashboard opens after sign-in.</p></div>
        <div className="overview-tools">{tools.map(({ title, text, href, icon: Icon, action }) => <article className="glass-card overview-tool" key={href}><span className="glass-icon"><Icon className="h-5 w-5" aria-hidden="true" /></span><h3>{title}</h3><p>{text}</p><Link href={href}>{action}<ArrowRight className="h-4 w-4" /></Link></article>)}</div>
      </section>
      <aside className="glass-card app-help-note"><div><h3>A workspace for your role.</h3><p>Clients manage their collection requests. Drivers work through assigned jobs. Admins and dispatchers coordinate operations. Sorters review collection tasks and access image verification tools.</p></div></aside>
    </div>
  )
}
