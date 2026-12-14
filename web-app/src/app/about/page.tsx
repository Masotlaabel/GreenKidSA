import Link from 'next/link'
import { ArrowRight, MapPin, UserCheck, Truck, Camera, Users, ShieldCheck, Leaf } from 'lucide-react'
import PageHero from '@/components/PageHero'
import { buttonVariants } from '@/components/ui/button'

const steps = [
  { icon: MapPin, title: 'Request a collection', text: 'Sign in, choose a waste type and add your estimated amount, area and street address. You can include photos, notes, a contact number and your preferred collection date and time.' },
  { icon: UserCheck, title: 'Coordinate the work', text: 'An admin or dispatcher reviews requests and assigns a driver. Their dashboard brings together requests, drivers, trucks, activity and collection reports.' },
  { icon: Truck, title: 'Follow the assigned job', text: 'Drivers open their assigned jobs, start a trip, complete the pre-arrival checklist and mark arrival before recording the collection.' },
  { icon: Camera, title: 'Record the collection', text: 'Drivers add the collected weight, proof photos and any notes. They can also report an issue to dispatch and review their day in the driver dashboard.' },
]

export default function AboutAppPage() {
  return (
    <div className="app-page about-app">
      <PageHero eyebrow="GET TO KNOW YOUR WORKSPACE" title="About the App" accent="Connected from the start." description="The GreenKidSA web app connects collection requests, field teams and dispatch in one operational workspace.">
        <Link href="/request-collection" className={buttonVariants({ className: 'app-primary' })}>Request a collection <ArrowRight className="h-4 w-4 ml-2" aria-hidden="true" /></Link>
        <Link href="/" className="glass-link">App Overview <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </PageHero>

      <section className="content-section" aria-labelledby="workflow-title">
        <div className="section-heading"><div><p className="section-kicker">HOW IT WORKS</p><h2 id="workflow-title">One request. A connected workflow.</h2></div><p>From the details you submit to the proof recorded in the field.</p></div>
        <div className="workflow-grid">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <article className="glass-card workflow-card" key={title}>
              <div className="workflow-top"><span className="glass-icon"><Icon className="h-5 w-5" aria-hidden="true" /></span><span className="step-number">0{index + 1}</span></div>
              <h3>{title}</h3><p>{text}</p>
            </article>
          ))}
        </div>
        <p className="workflow-note">Preferred times and urgency help describe your request. Submitting a request does not confirm a collection slot.</p>
      </section>

      <section className="content-section" aria-labelledby="roles-title">
        <div className="section-heading"><div><p className="section-kicker">A WORKSPACE FOR EACH ROLE</p><h2 id="roles-title">The right tools for your part.</h2></div></div>
        <div className="role-grid">
          <article className="glass-card role-card"><Users className="h-6 w-6" aria-hidden="true" /><h3>Clients &amp; community</h3><p>Request collections, follow their progress, review your rewards and explore the community leaderboard.</p></article>
          <article className="glass-card role-card"><Truck className="h-6 w-6" aria-hidden="true" /><h3>Drivers</h3><p>Work through assigned jobs using Jobs, Active Trip, Proof and My Day. Capture collection details and raise issues with dispatch.</p></article>
          <article className="glass-card role-card"><ShieldCheck className="h-6 w-6" aria-hidden="true" /><h3>Admins &amp; dispatchers</h3><p>Review and assign requests, monitor driver and truck information, follow activity and export collection reports.</p></article>
          <article className="glass-card role-card"><Leaf className="h-6 w-6" aria-hidden="true" /><h3>Sorters</h3><p>Review collection tasks, update collection progress and open the image verification form.</p></article>
        </div>
      </section>

      <aside className="app-help-note"><Leaf className="h-6 w-6 flex-shrink-0" aria-hidden="true" /><div><h3>Your account, your workspace.</h3><p>Sign in or create an account from the top bar. Dashboard access follows the role on your account. Use <strong>App Overview</strong> to stay in the app, or <strong>Home</strong> to visit the GreenKidSA corporate website.</p></div></aside>
    </div>
  )
}
