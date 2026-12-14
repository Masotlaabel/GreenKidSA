'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { MapPin, Trash, Coins, Medal, Settings, Home, Truck, ShieldCheck, LayoutDashboard, ClipboardList, BadgeCheck, Recycle, Info, ArrowUpRight, Leaf, type LucideIcon } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { CORPORATE_HOME_URL } from '@/lib/navigation'

const PUBLIC_ITEMS = [
  { href: '/', icon: LayoutDashboard, label: 'App Overview' },
  { href: '/request-collection', icon: MapPin, label: 'Report Waste' },
  { href: '/rewards', icon: Coins, label: 'Rewards' },
  { href: '/leaderboard', icon: Medal, label: 'Leaderboard' },
]
const CLIENT_ITEMS = [{ href: '/dashboard', icon: LayoutDashboard, label: 'Client Dashboard' }]
const DRIVER_ITEMS = [{ href: '/driver', icon: Truck, label: 'Driver Dashboard' }]
const ADMIN_ITEMS = [{ href: '/admin', icon: ShieldCheck, label: 'Admin Dashboard' }]
const SORTER_ITEMS = [
  { href: '/sorter', icon: Recycle, label: 'Sorter Dashboard' },
  { href: '/collect', icon: Trash, label: 'Collect Waste' },
  { href: '/verify', icon: BadgeCheck, label: 'Verify Collection' },
]

interface NavItemProps {
  href: string
  icon: LucideIcon
  label: string
  pathname: string
  onClose: () => void
}

function NavItem({ href, icon: Icon, label, pathname, onClose }: NavItemProps) {
  const active = pathname === href
  return (
    <Link href={href} onClick={onClose} className={`sidebar-link ${active ? 'is-active' : ''}`} aria-current={active ? 'page' : undefined}>
      <Icon className="h-5 w-5" aria-hidden="true" />
      <span>{label}</span>
      {active && <span className="nav-active-dot" aria-hidden="true" />}
    </Link>
  )
}

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname()
  const { user } = useAuth()
  const role = user?.role

  const extraItems = user ? [
    ...(!['driver', 'admin', 'dispatcher', 'sorter'].includes(role ?? '') ? CLIENT_ITEMS : []),
    ...(role === 'driver' || role === 'admin' ? DRIVER_ITEMS : []),
    ...(role === 'admin' || role === 'dispatcher' ? ADMIN_ITEMS.map(item => ({ ...item, label: role === 'dispatcher' ? 'Dispatch Dashboard' : item.label })) : []),
    ...(role === 'sorter' ? SORTER_ITEMS : []),
    { href: '/my-requests', icon: ClipboardList, label: 'My Requests' },
  ] : []

  return (
    <aside id="app-navigation" className={`app-sidebar ${open ? 'is-open' : ''}`}>
      <nav aria-label="Main navigation" className="sidebar-content">
        <div>
          <a href={CORPORATE_HOME_URL} className="sidebar-link corporate-home">
            <Home className="h-5 w-5" aria-hidden="true" />
            <span>Home</span>
            <ArrowUpRight className="h-4 w-4 ml-auto" aria-hidden="true" />
          </a>
          <p className="nav-group-label">Your workspace</p>
          <div className="space-y-1">
            {PUBLIC_ITEMS.map(item => <NavItem key={item.href} {...item} pathname={pathname} onClose={onClose} />)}
          </div>
          {extraItems.length > 0 && (
            <>
              <p className="nav-group-label">Your signed-in workspace</p>
              <div className="space-y-1">
                {extraItems.map(item => <NavItem key={item.href} {...item} pathname={pathname} onClose={onClose} />)}
              </div>
            </>
          )}
        </div>
        <div className="sidebar-footer">
          <NavItem href="/about" icon={Info} label="About the App" pathname={pathname} onClose={onClose} />
          {user && <NavItem href="/settings" icon={Settings} label="Settings" pathname={pathname} onClose={onClose} />}
          <div className="sidebar-note"><Leaf className="h-4 w-4" aria-hidden="true" /><span>Small actions.<br /><strong>Lasting impact.</strong></span></div>
        </div>
      </nav>
    </aside>
  )
}
