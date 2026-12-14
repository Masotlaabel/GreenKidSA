'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { ArrowRight, Plus, Clock, Truck, CheckCircle2, ClipboardList, RefreshCw, MapPin, Loader2 } from 'lucide-react'
import PageHero from '@/components/PageHero'
import { Button } from '@/components/ui/button'
import { getDashboardPath } from '@/lib/navigation'

interface CollectionSummary {
  _id: string
  wasteType: string
  address: string
  location: string
  amount: string
  status: string
  createdAt: string
  preferredDate?: string | null
}

const statusLabels: Record<string, string> = { pending: 'Awaiting assignment', in_progress: 'In progress', collected: 'Collected', verified: 'Verified', cancelled: 'Cancelled' }

export default function ClientDashboard() {
  const { user } = useAuth()
  const router = useRouter()
  const [requests, setRequests] = useState<CollectionSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/waste-requests')
      if (!response.ok) throw new Error('Your collection summary could not be loaded.')
      const data = await response.json()
      setRequests(data.requests ?? [])
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Please try again.') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    if (!user) return
    const destination = getDashboardPath(user.role)
    if (destination !== '/dashboard') { router.replace(destination); return }
    load()
  }, [user, router, load])

  const cards = [
    { label: 'My requests', value: requests.length, icon: ClipboardList },
    { label: 'Awaiting assignment', value: requests.filter(r => r.status === 'pending').length, icon: Clock },
    { label: 'In progress', value: requests.filter(r => r.status === 'in_progress').length, icon: Truck },
    { label: 'Collected & verified', value: requests.filter(r => ['collected', 'verified'].includes(r.status)).length, icon: CheckCircle2 },
  ]

  return (
    <div className="app-page client-dashboard">
      <PageHero compact eyebrow="CLIENT DASHBOARD" title={`Welcome, ${user?.name.split(' ')[0] ?? 'back'}.`} accent="Your collections, clearly." description="Request a collection, follow its progress and review proof from your collection team.">
        <Button asChild className="app-primary"><Link href="/request-collection"><Plus className="h-4 w-4 mr-2" />Request a collection</Link></Button>
        <Link href="/my-requests" className="glass-link">My Requests<ArrowRight className="h-4 w-4" /></Link>
      </PageHero>
      <div className="workspace-kpis">{cards.map(({ label, value, icon: Icon }) => <article key={label} className="glass-card workspace-kpi"><span className="glass-icon"><Icon className="h-5 w-5" aria-hidden="true" /></span><strong>{loading ? '—' : value}</strong><p>{label}</p></article>)}</div>
      <section className="glass-card collection-summary" aria-labelledby="collections-title">
        <div className="section-heading"><div><p className="section-kicker">YOUR ACTIVITY</p><h2 id="collections-title">Recent collections</h2></div><button className="workspace-refresh" onClick={load} aria-label="Refresh collection summary"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />Refresh</button></div>
        {loading ? <div className="workspace-loading" role="status"><Loader2 className="h-6 w-6 animate-spin" />Loading your requests…</div> : error ? <p className="workspace-error" role="alert">{error}</p> : requests.length === 0 ? <div className="workspace-empty"><ClipboardList className="h-8 w-8" /><h3>Your first collection starts here.</h3><p>When you submit a request, its status will appear in your workspace.</p><Link href="/request-collection">Request a collection<ArrowRight className="h-4 w-4" /></Link></div> : <div className="collection-summary-list">{requests.slice(0, 5).map(request => <Link key={request._id} href="/my-requests" className="collection-summary-row"><span className="glass-icon"><MapPin className="h-5 w-5" aria-hidden="true" /></span><span className="collection-row-copy"><strong>{request.wasteType} collection</strong><span>{request.address}</span><small>{request.location}{request.amount ? ` · ${request.amount}` : ''}</small></span><span className={`collection-status status-${request.status}`}>{statusLabels[request.status] ?? request.status}</span><ArrowRight className="h-4 w-4 flex-shrink-0" aria-hidden="true" /></Link>)}</div>}
      </section>
      <div className="workspace-quick-links"><Link href="/rewards" className="glass-card"><span>Rewards</span><p>Review your points and available rewards.</p><ArrowRight className="h-5 w-5" /></Link><Link href="/leaderboard" className="glass-card"><span>Leaderboard</span><p>Explore community contributions and recycling achievements.</p><ArrowRight className="h-5 w-5" /></Link></div>
    </div>
  )
}
