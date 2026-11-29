import Script from 'next/script'
import { Modal } from 'css-only-kit'
import 'css-only-kit/Modal.css'
import HeroBlob from '@/components/HeroBlob'
import { features } from './features'
import './page.css'

const isProduction = process.env.VERCEL_ENV === 'production'

/**
 * Home page component
 */
export default function HomePage() {
  const readyFeatures = features.filter((feature) => feature.status === 'ready')
  const comingFeatures = features.filter((feature) => feature.status === 'coming')

  return (
    <>
      {isProduction ? (
        <Script
          src="https://cloud.umami.is/script.js"
          strategy="afterInteractive"
          data-website-id="54a51612-5b48-4234-80f9-70dcfdc22e97"
          data-auto-track="false"
          data-domains="css-only-two.vercel.app"
        />
      ) : null}
      <section className="hero section">
        <div className="container">
          <div className="hero-content content-narrow">
            <div className="hero-blob">
              <HeroBlob />
            </div>
            <h1 className="hero-title">
              You don&apos;t need a new project.
              <br />
              Just swap the component.
            </h1>
            <p className="hero-subtitle">
              Modern CSS can replace JavaScript for interactions you thought required React state,
              effects, and event handlers. This is a showcase of measured trade-offs for senior
              frontend developers at React-first teams.
            </p>
            <div className="hero-actions">
              <Modal
                id="demo-modal"
                trigger="Try a CSS-Only Modal"
                triggerClassName="btn btn-primary"
              >
                <div className="modal-demo">
                  <h2>This modal adds zero JavaScript</h2>
                  <p>
                    It&apos;s powered by <code>commandfor</code> + <code>command</code> attributes
                    and <code>&lt;dialog closedby&gt;</code>. No useState, no event handlers, no
                    &quot;use client&quot;. Next.js still ships its own runtime.
                  </p>
                  <p>
                    This component is a React Server Component. Close with the × button or click
                    outside.
                  </p>
                </div>
              </Modal>
            </div>
          </div>
        </div>
      </section>

      <section className="features section" aria-labelledby="features-heading">
        <div className="container">
          <h2 id="features-heading" className="section-title">
            Seven CSS-Only Replacements
          </h2>

          <ul className="features-grid">
            {readyFeatures.map((feature) => (
              <li key={feature.slug}>
                <a
                  href={`/features/${feature.slug}`}
                  className="feature-card feature-card-ready"
                  aria-labelledby={`${feature.slug}-title`}
                  aria-describedby={`${feature.slug}-desc ${feature.slug}-usage`}
                >
                  <h3 id={`${feature.slug}-title`} className="feature-title">
                    {feature.title}
                  </h3>
                  <p id={`${feature.slug}-desc`} className="feature-description">
                    {feature.description}
                  </p>
                  <p id={`${feature.slug}-usage`} className="feature-usage">
                    <span className="feature-usage-label">Common usage</span>
                    <span className="feature-usage-text">{feature.usage}</span>
                  </p>
                </a>
              </li>
            ))}
          </ul>

          <h2 id="coming-next-heading" className="section-title features-coming-title">
            Coming next
          </h2>

          <ul className="features-grid" aria-labelledby="coming-next-heading">
            {comingFeatures.map((feature) => (
              <li key={feature.slug}>
                <a
                  href={`/features/${feature.slug}`}
                  className="feature-card feature-card-coming"
                  aria-labelledby={`${feature.slug}-title`}
                  aria-describedby={`${feature.slug}-status ${feature.slug}-desc ${feature.slug}-usage`}
                >
                  <span className="feature-caution" aria-hidden="true" />
                  <p id={`${feature.slug}-status`} className="feature-status">
                    Coming soon
                  </p>
                  <h3 id={`${feature.slug}-title`} className="feature-title">
                    {feature.title}
                  </h3>
                  <p id={`${feature.slug}-desc`} className="feature-description">
                    {feature.description}
                  </p>
                  <p id={`${feature.slug}-usage`} className="feature-usage">
                    <span className="feature-usage-label">Common usage</span>
                    <span className="feature-usage-text">{feature.usage}</span>
                  </p>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pitch section">
        <div className="container content-narrow">
          <h2 className="pitch-title">For React teams shipping to real users</h2>
          <div className="pitch-content stack-md">
            <p>
              You don&apos;t need to rewrite your app. When the performance trade-off is worth it,
              swap individual components: one <code>&lt;Modal&gt;</code>, one carousel, one tooltip.
            </p>
            <p>
              Each feature page shows measured bundle size, main-thread time, and Interaction to
              Next Paint (INP) costs, plus an honest verdict on browser support and complexity.
            </p>
            <p>
              The component kit is designed for gradual adoption: React Server Components, CSS in
              cascade layers for easy theming, and clear fallback guidance.
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
