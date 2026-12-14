import type { ReactNode } from 'react'

interface PageHeroProps {
  eyebrow: string
  title: string
  accent?: string
  description: string
  compact?: boolean
  children?: ReactNode
  image?: { src: string; alt: string; caption: string }
}

export default function PageHero({ eyebrow, title, accent, description, compact, children, image }: PageHeroProps) {
  return (
    <section className={`page-hero ${compact ? 'page-hero-compact' : ''}`}>
      <div className={image ? 'hero-layout' : 'hero-content'}>
        <div className="hero-copy">
          <p className="app-eyebrow"><span aria-hidden="true" />{eyebrow}</p>
          <h1>{title}{accent && <em>{accent}</em>}</h1>
          <p className="hero-description">{description}</p>
          {children && <div className="hero-actions">{children}</div>}
        </div>
        {image && (
          <figure className="hero-image-glass">
            <img src={image.src} alt={image.alt} width="900" height="560" fetchPriority="high" />
            <figcaption><span className="caption-dot" aria-hidden="true" />{image.caption}</figcaption>
          </figure>
        )}
      </div>
    </section>
  )
}
