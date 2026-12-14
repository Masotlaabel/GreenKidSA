'use client'

import Link from 'next/link'
import { ClipboardList, BadgeCheck, ArrowRight, Recycle } from 'lucide-react'
import PageHero from '@/components/PageHero'
import { buttonVariants } from '@/components/ui/button'

export default function SorterDashboard() {
  return (
    <div className="app-page sorter-dashboard">
      <PageHero compact eyebrow="SORTER DASHBOARD" title="Sort with care." accent="Record the difference." description="Review collection tasks, follow their progress and open your image verification tools." />
      <div className="sorter-tool-grid">
        <article className="glass-card sorter-tool"><span className="glass-icon"><ClipboardList className="h-6 w-6" aria-hidden="true" /></span><p className="section-kicker">01 · COLLECTION TASKS</p><h2>Collect Waste</h2><p>Find a collection, review its details and photos, then update its progress as the work is completed.</p><Link href="/collect" className={buttonVariants({ className: 'app-primary' })}>Open collection queue<ArrowRight className="h-4 w-4 ml-2" /></Link></article>
        <article className="glass-card sorter-tool"><span className="glass-icon"><BadgeCheck className="h-6 w-6" aria-hidden="true" /></span><p className="section-kicker">02 · COLLECTION PROOF</p><h2>Verify Collection</h2><p>Open the image verification form and preview a waste image result.</p><Link href="/verify" className={buttonVariants({ className: 'app-primary' })}>Open verification<ArrowRight className="h-4 w-4 ml-2" /></Link></article>
      </div>
      <aside className="glass-card app-help-note"><Recycle className="h-6 w-6 flex-shrink-0" aria-hidden="true" /><div><h3>Keep each collection in view.</h3><p>Return to the collection queue to review task details, photos and status as the work progresses.</p></div></aside>
    </div>
  )
}
