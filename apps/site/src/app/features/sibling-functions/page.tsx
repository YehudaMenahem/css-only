import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { FeatureTemplate } from '@/components/FeatureTemplate'
import { IndexedDemos } from './IndexedDemos'
import { ringLabels, spreadLabels, staggerNotes } from './items'
import './page.css'

const siblingSupport = 'https://caniuse.com/wf-sibling-count'
const siblingIndexDocs =
  'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/sibling-index'
const siblingCountDocs =
  'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/sibling-count'
const siblingBaseline =
  'https://web-platform-dx.github.io/web-features-explorer/features/sibling-count/'
const reducedMotionDocs =
  'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion'
const cosDocs = 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/cos'

function Source({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener">
      {children}
    </a>
  )
}

const beforeCode = `import type { CSSProperties } from 'react'
import { ringLabels, spreadLabels, staggerNotes } from './items'

type IndexedStyle = CSSProperties & {
  '--i': number
  '--n': number
}

/* React's CSSProperties type has no custom-property index. */
function indexedStyle(index: number, count: number): IndexedStyle {
  return { '--i': index, '--n': count }
}

export function IndexedDemos() {
  return (
    <ul className="sibling-stagger" aria-label="JavaScript stagger">
      {staggerNotes.map((note, index) => (
        <li
          key={note.kicker}
          className="sibling-stagger-item"
          style={indexedStyle(index, staggerNotes.length)}
        >
          <span className="sibling-stagger-kicker">{note.kicker}</span>
          <p>{note.text}</p>
        </li>
      ))}
    </ul>
  )
}

/* The even row and the circle call indexedStyle the same way.
   map() is 0-based, so the delay matches (sibling-index() - 1). */
.sibling-demo-js .sibling-stagger-item {
  animation-delay: calc(var(--i) * 80ms);
}

.sibling-demo-js .sibling-spread-item {
  flex: 1 1 calc((100% - (var(--n) - 1) * var(--sibling-gap)) / var(--n));
  min-width: 0;
}

.sibling-demo-js .sibling-ring-item {
  --angle: calc(var(--i) * 360deg / var(--n) - 90deg);
  position: absolute;
  top: calc(50% + sin(var(--angle)) * 32%);
  left: calc(50% + cos(var(--angle)) * 32%);
  translate: -50% -50%;
}`

const afterCode = `<ul className="sibling-stagger" aria-label="CSS stagger">
  {staggerNotes.map((note) => (
    <li key={note.kicker} className="sibling-stagger-item">
      <span className="sibling-stagger-kicker">{note.kicker}</span>
      <p>{note.text}</p>
    </li>
  ))}
</ul>

/* Server Component. No style attribute, no "use client".
   The functions return a number, so @supports tests a declaration.
   https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/sibling-index */
@supports (top: calc(sibling-index() * 1px)) and (top: calc(sibling-count() * 1px)) {
  @media (prefers-reduced-motion: no-preference) {
    .sibling-demo-css .sibling-stagger-item {
      animation-name: sibling-rise;
      animation-duration: 700ms;
      animation-timing-function: ease;
      animation-fill-mode: both;
      animation-delay: calc((sibling-index() - 1) * 80ms);
    }
  }

  .sibling-demo-css .sibling-spread-item {
    flex: 1 1 calc((100% - (sibling-count() - 1) * var(--sibling-gap)) / sibling-count());
    min-width: 0;
  }

  .sibling-demo-css .sibling-ring-item {
    --angle: calc((sibling-index() - 1) * 360deg / sibling-count() - 90deg);
    position: absolute;
    top: calc(50% + sin(var(--angle)) * 32%);
    left: calc(50% + cos(var(--angle)) * 32%);
    translate: -50% -50%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sibling-demo-css .sibling-stagger-item {
    animation: none;
  }
}`

export default function SiblingFunctionsPage() {
  return (
    <FeatureTemplate
      title="Sibling Functions"
      before="style={{'--i': index}}"
      after="sibling-index() + sibling-count()"
      lead="Stagger and place siblings in CSS — no index written on each element."
      description="A delay, an even row, or a circle, from each item's place among its siblings. The same layout as mapping the array index into a CSS variable, with the count kept in the stylesheet."
      beforeDemo={
        <div className="sibling-demo-block">
          <IndexedDemos />
          <p className="sibling-demo-note">
            Server Component. map() writes --i and --n on every element while React renders. There
            is no event handler and no client bundle. The attributes are in the HTML. map() counts
            from 0. Inserting, removing, or reordering renders the list again and writes every
            attribute again. This is the small version of the pattern. There is no library in the
            bundle figure, because the usual code is this loop.
          </p>
        </div>
      }
      afterDemo={
        <div className="sibling-demo-block">
          <div className="sibling-demo sibling-demo-css">
            <div className="sibling-example">
              <p className="sibling-kicker">Staggered delay</p>
              <ul className="sibling-stagger" aria-label="CSS stagger">
                {staggerNotes.map((note) => (
                  <li key={note.kicker} className="sibling-stagger-item">
                    <span className="sibling-stagger-kicker">{note.kicker}</span>
                    <p>{note.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="sibling-example">
              <p className="sibling-kicker">Even widths</p>
              <ul className="sibling-spread" aria-label="CSS even widths">
                {spreadLabels.map((label) => (
                  <li key={label} className="sibling-spread-item">
                    {label}
                  </li>
                ))}
              </ul>
            </div>
            <div className="sibling-example">
              <p className="sibling-kicker">Circle</p>
              <ul className="sibling-ring" aria-label="CSS circle">
                {ringLabels.map((label) => (
                  <li key={label} className="sibling-ring-item">
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="sibling-demo-note">
            Server Component. <Source href={siblingIndexDocs}>sibling-index()</Source> and{' '}
            <Source href={siblingCountDocs}>sibling-count()</Source> read the list in the
            stylesheet. These elements have no style attribute. The stagger is attached only when
            both functions are supported and prefers-reduced-motion is no-preference. Otherwise the
            notes stay in their finished state. Without the functions, each chip is as wide as its
            word and the circle is a wrapping row. The circle is layout, so a reader who asked for
            reduced motion still gets it where the functions exist.
          </p>
        </div>
      }
      beforeCode={beforeCode}
      afterCode={afterCode}
      costs={{
        beforeSize: '15 style attrs',
        afterSize: '0 style attrs',
        beforeINP: 'rewrite on render',
        afterINP: 'no style writes',
        note: 'Fifteen is the number of style attributes this page renders in the before column: five staggered notes, four width chips, and six circle items. Each one is a custom-property pair, --i and --n. React prints an attribute as style="--i:0;--n:5", 21 characters, 315 characters across the fifteen items. The after column renders none of them. 0 KB is client JavaScript either way. Neither demo is a Client Component. Next.js still ships its own runtime on pages that need one, and this page’s stylesheet still downloads. INP was not lab-measured. There is no click handler on either side. The difference shows up when the list changes. React renders again and rewrites every style attribute. sibling-index() and sibling-count() recompute from the element children, and the HTML stays the same. map() is zero-based. sibling-index() is one-based, like :nth-child(), so the after delay subtracts 1 and the two columns match.',
      }}
      browserSupport={{
        chrome: '138+',
        firefox: '154+',
        safari: '26.2+',
        note: (
          <>
            These versions are{' '}
            <Source href={siblingSupport}>sibling-index() and sibling-count()</Source> (
            <Source href={siblingIndexDocs}>MDN</Source>):{' '}
            <Source href={siblingSupport}>
              Chrome 138, Edge 138, Firefox 154, and Safari 26.2.
            </Source>{' '}
            Safari on iOS matches Safari, from 26.2. The feature has been{' '}
            <Source href={siblingBaseline}>Baseline Newly Available since 18 August 2026</Source>,
            the day Firefox 154 shipped it (
            <Source href={siblingIndexDocs}>MDN: since August 2026</Source>).{' '}
            <Source href={siblingSupport}>Can I use</Source> puts global usage at 86.34%. Firefox
            before 154 has no support, and neither does Safari 26.1 or Chrome 137.{' '}
            <Source href={siblingCountDocs}>sibling-count()</Source> includes the element itself.{' '}
            <Source href={siblingIndexDocs}>sibling-index()</Source> starts at 1 and counts every
            element child of the parent, the same way :nth-child() does. A heading in that parent
            shifts every index. Both functions return a number, so this page’s @supports test is the
            declaration top: calc(sibling-index() * 1px), combined with the same test for
            sibling-count(). Outside that block the stagger stays off, the chips keep the width of
            their words, and the circle is a wrapping row.{' '}
            <Source href={reducedMotionDocs}>prefers-reduced-motion</Source> leaves a time-based
            animation running. This page attaches the stagger only when the preference is
            no-preference, and it sets animation to none when the preference is reduce. The circle
            is position, so it stays. The circle also uses{' '}
            <Source href={cosDocs}>cos() and sin()</Source>, which shipped in Chrome 111, Firefox
            108, and Safari 15.4. Those versions are older than the sibling functions, so the
            fallback is decided by sibling-index() and sibling-count(). There is no polyfill. A
            polyfill would walk the children and write --i and --n, which is the column on the left.
          </>
        ),
      }}
      verdict={
        <>
          <p>
            Ship it for a stagger, an even row, or a circle whose index is the element’s place among
            its element siblings, when the audience is on{' '}
            <Source href={siblingSupport}>
              Chrome 138, Edge 138, Firefox 154, and Safari 26.2, or later.
            </Source>{' '}
            The page that renders the lists stays a Server Component. The functions run from the
            first HTML, including before any client bundle arrives, and the stagger stays off when
            the reader has asked for reduced motion.
          </p>
          <p>
            Keep the inline variables when you still support{' '}
            <Source href={siblingSupport}>Firefox before 154, Safari 26.1, or Chrome 137</Source>,
            or when the index is one you computed: a filtered list, a hidden row you want to skip,
            or a parent that also contains a heading. sibling-index() counts every element child.
            The fallback on this page is a static stack, content-sized chips, and a wrapping row. It
            leaves the stagger and the circle for browsers that can compute them.
          </p>
          <p>
            The map buys an index you chose, and it puts that choice on every element. CSS buys an
            index that follows the DOM, and leaves older browsers on a layout that can still be
            read. Pick the gap you can live with.
          </p>
        </>
      }
    />
  )
}

export const metadata: Metadata = {
  title: 'Sibling Functions | CSS-Only Showcase',
  description:
    'Replace a mapped style={{ --i: index }} with sibling-index() and sibling-count(). Browser support, reduced motion, and the trade-offs.',
}
