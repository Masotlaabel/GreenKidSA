'use client'

import { useEffect, useRef, type ReactNode } from 'react'

export default function ModalFocusBoundary({ children, className }: { children: ReactNode; className: string }) {
  const boundary = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const panel = boundary.current
    if (!panel) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const controls = () => Array.from(panel.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]')).filter(element => element.getClientRects().length > 0 && !element.closest('[aria-hidden="true"]'))
    const initialFocus = panel.querySelector<HTMLInputElement>('input[name="email"]') ?? controls()[0]
    initialFocus?.focus({ preventScroll: true })

    const handleKeys = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        panel.querySelector<HTMLButtonElement>('.auth-close')?.click()
      }
      if (event.key !== 'Tab') return
      const available = controls()
      const first = available[0], last = available[available.length - 1]
      if (!first) return
      const active = document.activeElement
      if (!available.includes(active as HTMLElement) || (!event.shiftKey && active === last)) {
        event.preventDefault()
        first.focus()
      } else if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      }
    }
    document.addEventListener('keydown', handleKeys)
    return () => {
      document.removeEventListener('keydown', handleKeys)
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true })
    }
  }, [])

  return <div ref={boundary} className={className}>{children}</div>
}
