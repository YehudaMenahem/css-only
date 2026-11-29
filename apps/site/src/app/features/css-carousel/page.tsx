import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { FeatureTemplate } from '@/components/FeatureTemplate'
import { ScriptedCarousel } from './ScriptedCarousel'
import { carouselSlides } from './slides'
import './page.css'

const scrollButtonSupport = 'https://caniuse.com/wf-scroll-buttons'
const scrollMarkerSupport = 'https://caniuse.com/wf-scroll-markers'
const scrollButtonDocs =
  'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::scroll-button'
const scrollMarkerDocs =
  'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::scroll-marker'
const markerGroupDocs =
  'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scroll-marker-group'
const targetCurrentDocs =
  'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:target-current'
const scrollButtonsFeature =
  'https://web-platform-dx.github.io/web-features-explorer/features/scroll-buttons/'
const scrollMarkersFeature =
  'https://web-platform-dx.github.io/web-features-explorer/features/scroll-markers/'
const scrollSnapSupport = 'https://caniuse.com/css-snappoints'
const scrollSnapBaseline =
  'https://web-platform-dx.github.io/web-features-explorer/features/scroll-snap/'
const scrollSnapDocs =
  'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scroll-snap-type'
const scrollBehaviorDocs =
  'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scroll-behavior'
const reducedMotionDocs =
  'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion'
const chrome135 = 'https://developer.chrome.com/release-notes/135'
const firefoxButtons = 'https://bugzilla.mozilla.org/show_bug.cgi?id=1964448'
const firefoxMarkers = 'https://bugzilla.mozilla.org/show_bug.cgi?id=2073202'
const emblaBundle = 'https://bundlephobia.com/package/embla-carousel-react@8.6.0'
const swiperBundle = 'https://bundlephobia.com/package/swiper@14.5.0'

function Source({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener">
      {children}
    </a>
  )
}

const beforeCode = `'use client'

import { useState, type KeyboardEvent } from 'react'
import { carouselSlides } from './slides'

const lastSlide = carouselSlides.length - 1

export function ScriptedCarousel() {
  const [index, setIndex] = useState(0)

  const move = (delta: number) => {
    setIndex((current) => Math.min(lastSlide, Math.max(0, current + delta)))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    move(event.key === 'ArrowRight' ? 1 : -1)
  }

  return (
    <div
      className="carousel-js"
      role="region"
      aria-label="JavaScript carousel"
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div className="carousel-track" style={{ transform: 'translateX(' + index * -100 + '%)' }}>
        {carouselSlides.map((slide, slideIndex) => (
          <article key={slide.kicker} aria-hidden={slideIndex === index ? undefined : true}>
            {slide.kicker}
          </article>
        ))}
      </div>
      <button type="button" aria-label="Previous slide" disabled={index === 0} onClick={() => move(-1)}>
        ‹
      </button>
      <button type="button" aria-label="Next slide" disabled={index === lastSlide} onClick={() => move(1)}>
        ›
      </button>
    </div>
  )
}

/* The transition is CSS, and reduced motion removes it.
   The index still changes. It just does not glide. */
@media (prefers-reduced-motion: no-preference) {
  .carousel-js .carousel-track {
    transition: transform 250ms ease;
  }
}`

const afterCode = `<ul className="carousel-track" tabIndex={0} aria-label="CSS scroll carousel">
  <li className="carousel-slide">
    <span className="carousel-kicker">Snap</span>
    <p>One slide fills the frame.</p>
  </li>
</ul>

/* Server Component. No handlers, no "use client".
   Snap is the fallback. Buttons and markers are the enhancement.
   https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::scroll-button */
.carousel-css .carousel-track {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 100%;
  overflow-x: auto;
  scroll-behavior: auto;
  scroll-snap-type: x mandatory;
}

.carousel-css .carousel-slide {
  scroll-snap-align: start;
  scroll-snap-stop: always;
}

@media (prefers-reduced-motion: no-preference) {
  .carousel-css .carousel-track {
    scroll-behavior: smooth;
  }
}

@supports selector(::scroll-button(inline-start)) and selector(::scroll-marker) and
  (scroll-marker-group: after) {
  .carousel-css .carousel-track {
    anchor-name: --css-carousel;
    scroll-marker-group: after;
  }

  .carousel-css .carousel-slide::scroll-marker {
    content: counter(carousel-slide) / 'Show Snap';
  }

  .carousel-css .carousel-slide::scroll-marker:target-current {
    background: var(--color-accent);
  }

  .carousel-css .carousel-track::scroll-button(inline-start) {
    content: '‹' / 'Scroll back';
    position-anchor: --css-carousel;
  }

  .carousel-css .carousel-track::scroll-button(inline-end) {
    content: '›' / 'Scroll forward';
  }
}`

export default function CSSCarouselPage() {
  return (
    <FeatureTemplate
      title="CSS Carousel"
      before="Embla / Swiper"
      after="::scroll-button() + ::scroll-marker"
      lead="Build a carousel in CSS — no Embla or Swiper."
      description="A row of slides that snaps as it scrolls, with previous, next, and markers where the browser can draw them. The same job as Embla or Swiper, without a client component."
      beforeDemo={
        <div className="carousel-demo">
          <ScriptedCarousel />
          <p className="carousel-note">
            Client Component. The index lives in state. Previous, Next, and the numbered dots call
            setState, and a transform moves the track. Nothing moves until the file hydrates. Arrow
            keys call the same updater. The transform transition is omitted when
            prefers-reduced-motion is reduce, and the index still changes. This is the small version
            of the pattern. The bundle figure below is Embla, which is what teams install for this.
            Swiper is the other common library, and its default entry is larger.
          </p>
        </div>
      }
      afterDemo={
        <div className="carousel-demo carousel-css">
          <ul className="carousel-track" tabIndex={0} aria-label="CSS scroll carousel">
            {carouselSlides.map((slide, slideIndex) => (
              <li key={slide.kicker} className="carousel-slide">
                <span className="carousel-index">{String(slideIndex + 1).padStart(2, '0')}</span>
                <span className="carousel-kicker">{slide.kicker}</span>
                <p>{slide.text}</p>
              </li>
            ))}
          </ul>
          <p className="carousel-note">
            Server Component. The list snaps on its own, including before any JavaScript loads.
            ::scroll-button() and ::scroll-marker are inside @supports. A browser without them still
            has this row, and it still swipes and snaps. The scrollbar stays so that path is
            visible. scroll-behavior: smooth is applied only when prefers-reduced-motion is
            no-preference. The list is one tab stop. Where the marker group exists, the browser
            exposes it as a tablist and the scroll buttons are real buttons.
          </p>
        </div>
      }
      beforeCode={beforeCode}
      afterCode={afterCode}
      costs={{
        beforeSize: 'Embla 7.1 KB',
        afterSize: '0 KB added',
        beforeINP: 'after hydration',
        afterINP: 'no React work',
        note: '7.1 KB is Bundlephobia’s minified-and-gzipped size for embla-carousel-react 8.6.0, measured November 2026. The gzipped byte count is 7,277. The minified size is 17,975 bytes. It is a synthetic default-entry bundle, so an app’s real output will differ, and it is not the size of the carousel on the left. That demo is smaller and still has to be a Client Component. Embla is headless: previous, next, dots, and the ARIA are more code you write, and the React runtime is not inside the 7.1 KB. Swiper 14.5.0 is 20.1 KB minified and gzipped on the same basis, 20,613 gzipped bytes, from a 67,336-byte minified default entry. That package is not marked side-effect free, modular imports can land lower, and swiper/css is separate. This page does not claim that smaller number. 0 KB added is the snap, and, where the browser has them, the scroll buttons and markers. The page ships no client JavaScript for that behavior. Next.js still ships its own runtime, and the stylesheet still downloads. INP was not lab-measured. The buttons on the left run only after hydration. Scrolling the list on the right never enters React, and neither does a pseudo-element button.',
      }}
      browserSupport={{
        chrome: '135+',
        firefox: 'Not supported',
        safari: 'Not supported',
        note: (
          <>
            These versions are <Source href={scrollButtonDocs}>::scroll-button()</Source> and{' '}
            <Source href={scrollMarkerDocs}>::scroll-marker</Source> (
            <Source href={scrollButtonSupport}>Can I use: scroll buttons</Source>,{' '}
            <Source href={scrollMarkerSupport}>scroll markers</Source>).{' '}
            <Source href={chrome135}>Chrome 135</Source> shipped both on 1 April 2025, and Edge 135
            shipped them on 4 April 2025. <Source href={scrollButtonSupport}>Can I use</Source> puts
            global usage at 73.28% for each, and it marks Chrome, Edge, Opera 120+, and Samsung
            Internet 29+ as supported. Firefox does not support either. Scroll buttons are{' '}
            <Source href={firefoxButtons}>Firefox bug 1964448</Source>, still open. Scroll markers
            are <Source href={firefoxMarkers}>Firefox bug 2073202</Source>, a meta bug opened to
            implement the feature, also still open. Safari, including Safari on iOS, does not
            support either through 27.3. <Source href={scrollButtonSupport}>Can I use</Source> marks
            Safari Technology Preview as not supported for scroll buttons, and the{' '}
            <Source href={scrollMarkerSupport}>scroll-markers feature row</Source> marks Technology
            Preview as not supported too. The separate{' '}
            <Source href="https://caniuse.com/mdn-css_selectors_scroll-marker">
              ::scroll-marker selector row
            </Source>{' '}
            leaves Technology Preview unknown. Both features are{' '}
            <Source href={scrollButtonsFeature}>Limited availability</Source>, not Baseline (
            <Source href={scrollMarkersFeature}>scroll markers</Source> the same).{' '}
            <Source href={markerGroupDocs}>scroll-marker-group</Source> places the dots, and{' '}
            <Source href={targetCurrentDocs}>:target-current</Source> styles the active one.{' '}
            <Source href={scrollMarkerDocs}>MDN</Source> says a scroll container with a marker group
            is exposed with tablist semantics, so Left and Right move between slides, and the
            markers themselves are in the tab order. <Source href={scrollButtonDocs}>MDN</Source>{' '}
            says each scroll button is a real button, and that it is disabled when that direction
            cannot scroll. In Chrome 153 the accessible name is the content text, so this page sets
            alternative text: Scroll back and Scroll forward. The markers are tabs, named for each
            slide. The <code>prev</code> and <code>next</code> button directions are in the spec and
            are not implemented in any browser. This page uses <code>inline-start</code> and{' '}
            <code>inline-end</code>. The buttons are taken out of the scroll flow with anchor
            positioning, which Chrome 135 already has. Scroll snap is a different feature and it is
            the fallback:{' '}
            <Source href={scrollSnapBaseline}>Baseline Widely Available since 15 July 2022</Source>,{' '}
            <Source href={scrollSnapSupport}>Chrome 69, Firefox 68, Safari 11</Source>, global usage
            97.54% (<Source href={scrollSnapDocs}>MDN</Source>). Without the pseudo-elements the row
            is still a swipeable scroll-snap carousel. The scrollbar stays visible for that reason.
            There is no polyfill. A polyfill would put the JavaScript back.{' '}
            <Source href={scrollBehaviorDocs}>scroll-behavior: smooth</Source> is also separate, and
            this page applies it only inside{' '}
            <Source href={reducedMotionDocs}>prefers-reduced-motion: no-preference</Source>. A
            reduced-motion preference does not turn snap off. It turns the glide off, so the next
            slide arrives in one jump.
          </>
        ),
      }}
      verdict={
        <>
          <p>
            Ship the scroll-snap row for any current browser. It is{' '}
            <Source href={scrollSnapBaseline}>Baseline Widely Available</Source>, it works before
            the client bundle arrives, and the page that renders it stays a Server Component. Swipe,
            the scrollbar, and a focused scroller are the controls you can count on everywhere.
          </p>
          <p>
            Ship <Source href={scrollButtonDocs}>::scroll-button()</Source> and{' '}
            <Source href={scrollMarkerDocs}>::scroll-marker</Source> when the audience is on Chrome
            135+, Edge 135+, or another Chromium browser that matches them. That is{' '}
            <Source href={scrollButtonSupport}>about 73.28% of global usage</Source>, and it is not
            Baseline. Firefox and Safari do not draw the buttons or the dots. In those browsers the
            same markup is the snap scroller above. The list has <code>tabindex=&quot;0&quot;</code>
            , so it is one keyboard stop. Where the marker group exists, arrow keys move a slide and
            the buttons disable at the ends. Where it does not, a short arrow-key nudge can snap
            back to the current slide, because <code>scroll-snap-type: x mandatory</code> pulls to
            the nearest snap point. The scrollbar still moves it. A key listener would put the
            JavaScript back.
          </p>
          <p>
            Keep <Source href={emblaBundle}>Embla</Source> or{' '}
            <Source href={swiperBundle}>Swiper</Source> when you need the previous and next buttons
            in Firefox and Safari, or when you need a loop, autoplay, variable-width slides, or
            synced thumbnails. Embla is headless, so you still write the controls. Swiper includes
            them and costs more JavaScript. Either library is idle until hydration. CSS buys the
            snap now, and the buttons and dots only where Chromium has shipped them. Pick the gap
            you can live with.
          </p>
        </>
      }
    />
  )
}

export const metadata: Metadata = {
  title: 'CSS Carousel | CSS-Only Showcase',
  description:
    'Replace Embla or Swiper with scroll snap, ::scroll-button(), and ::scroll-marker. Browser support, keyboard access, reduced motion, and the trade-offs.',
}
