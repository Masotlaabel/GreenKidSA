"use client"
import { useState, useEffect } from "react"
import Script from 'next/script'
import { usePathname } from 'next/navigation'
// @ts-ignore: side-effect import of globals CSS without type declarations
import "./globals.css"
import Header from "@/components/Header"
import Sidebar from "@/components/Sidebar"
// @ts-ignore: side-effect import of Leaflet CSS without type declarations
import 'leaflet/dist/leaflet.css'
import './liquid-glass.css'
import './auth.css'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from "@/context/AuthContext"
import RoleLanding from '@/components/RoleLanding'
import WorkspaceGate from '@/components/WorkspaceGate'
import Footer from '@/components/Footer'
import './workspaces.css'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    window.dispatchEvent(new Event('gksa:page'))
  }, [pathname])

  useEffect(() => {
    if (!sidebarOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [sidebarOpen])

  return (
    <html lang="en">
      <head>
        <title>GreenKidSA | Web App</title>
        <link rel="stylesheet" href="/assets/analytics.css" />
        <link rel="icon" href="/brand/greenkid-emblem.svg" type="image/svg+xml" />
        <meta name="description" content="The GreenKidSA workspace for collection requests, drivers and dispatch." />
      </head>
      <body className="greenkidsa-app">
        <AuthProvider>
          <RoleLanding />
          <div className="app-shell">
            <a href="#app-content" className="skip-link">Skip to content</a>
            <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} menuOpen={sidebarOpen} totalEarnings={0} />
            <div className="app-workspace">
              {sidebarOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
              <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
              <main id="app-content" className="app-main" tabIndex={-1}>
                <WorkspaceGate>{children}</WorkspaceGate>
                <Footer />
              </main>
            </div>
          </div>
          <Toaster />
        </AuthProvider>
        <Script src="/assets/analytics.js" strategy="afterInteractive" />
      </body>
    </html>
  )
}
