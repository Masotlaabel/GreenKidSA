import Link from 'next/link'
import { CORPORATE_HOME_URL } from '@/lib/navigation'

export default function Footer() {
  return <footer className="app-footer"><div><strong>GreenKidSA</strong><span>Let us take care of your waste.</span><a href="mailto:info@greenkidsa.co.za">info@greenkidsa.co.za</a></div><nav aria-label="Footer navigation"><Link href="/">App Overview</Link><Link href="/about">About the App</Link><a href={CORPORATE_HOME_URL}>Corporate Home ↗</a><button type="button" data-gk-preferences="">Cookie settings</button></nav></footer>
}
