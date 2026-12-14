import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, Info } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import PageHero from '@/components/PageHero'

// These tools still run on the original service. Its direct database client
// and third-party keys must never be included in this frontend.
const services = {
  rewards: {
    title: 'Rewards',
    label: 'YOUR CONTRIBUTION',
    description: 'View your reward balance, check past transactions and explore the rewards you can redeem.',
    action: 'Open my rewards',
  },
  leaderboard: {
    title: 'Leaderboard',
    label: 'COMMUNITY CONTRIBUTIONS',
    description: 'See how contributors rank in the GreenKidSA rewards programme and explore the points they’ve earned.',
    action: 'View current rankings',
  },
  report: {
    title: 'Waste reports',
    label: 'COMMUNITY REPORTING',
    description: 'Use the original reporting tool for a photo report, or request a collection here in the app.',
    action: 'Open waste reports',
  },
  messages: {
    title: 'Messages',
    label: 'GREENKIDSA ASSISTANT',
    description: 'Continue to the GreenKidSA messaging service to ask about waste and recycling.',
    action: 'Open messages',
  },
}

export default function ExistingService({ tool }: { tool: keyof typeof services }) {
  const item = services[tool]
  return (
    <div className="app-page">
      <PageHero eyebrow={item.label} title={item.title} description={item.description}>
        <a className={buttonVariants({className:'app-primary'})}
           href={'https://www.greenkidsa.com/' + tool} target="_blank" rel="noopener noreferrer">
          {item.action}<ArrowUpRight className="ml-2 h-4 w-4" aria-hidden="true" />
        </a>
        {tool === 'report' ? <Link className="glass-link" href="/request-collection">Request a collection</Link>
          : <Link className="glass-link" href="/"><ArrowLeft className="h-4 w-4" aria-hidden="true" />App Overview</Link>}
      </PageHero>
      <aside className="glass-card app-help-note">
        <Info className="shrink-0 h-6 w-6" aria-hidden="true" />
        <div><h3>Your workspace stays open here.</h3>
          <p>{item.title} opens in a new tab at www.greenkidsa.com. If prompted, sign in there with your existing GreenKidSA account.</p>
        </div>
      </aside>
    </div>
  )
}
