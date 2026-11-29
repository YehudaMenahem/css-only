import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import { FeatureTemplate } from '@/components/FeatureTemplate'
import { editionOptions } from './options'
import { ScriptedSelect } from './ScriptedSelect'
import './page.css'

const selectSupport = 'https://caniuse.com/mdn-css_properties_appearance_base-select'
const selectDocs =
  'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/appearance'
const selectGuide =
  'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Customizable_select'
const selectBaseline =
  'https://web-platform-dx.github.io/web-features-explorer/features/customizable-select/'
const pickerDocs = 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::picker'
const pickerIconDocs =
  'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::picker-icon'
const checkmarkDocs =
  'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::checkmark'
const firefoxExperimental =
  'https://developer.mozilla.org/en-US/docs/Mozilla/Firefox/Experimental_features'
const firefoxBug = 'https://bugzilla.mozilla.org/show_bug.cgi?id=1974787'
const chromeSelect = 'https://developer.chrome.com/blog/a-customizable-select'
const selectBundle = 'https://bundlephobia.com/package/react-select@5.10.2'

function Source({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener">
      {children}
    </a>
  )
}

const beforeCode = `'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { editionOptions, type EditionValue } from './options'

export function ScriptedSelect() {
  const id = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef(0)
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState<EditionValue>(editionOptions[0].value)
  const [active, setActive] = useState(0)

  const selectedIndex = Math.max(
    0,
    editionOptions.findIndex((option) => option.value === value)
  )
  const selected = editionOptions[selectedIndex] ?? editionOptions[0]

  useEffect(() => {
    if (!open) return

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        return
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const delta = event.key === 'ArrowDown' ? 1 : -1
        const next = Math.min(
          editionOptions.length - 1,
          Math.max(0, activeRef.current + delta)
        )
        activeRef.current = next
        setActive(next)
      }
      if (event.key === 'Enter') {
        event.preventDefault()
        const option = editionOptions[activeRef.current]
        if (!option) return
        setValue(option.value)
        setOpen(false)
      }
    }

    const onPointer = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (rootRef.current?.contains(target)) return
      setOpen(false)
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id + '-list'}
        onClick={() => setOpen((current) => !current)}
      >
        {selected.label}
      </button>
      {open ? (
        <ul id={id + '-list'} role="listbox">
          {editionOptions.map((option, index) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              data-active={index === active ? 'true' : 'false'}
              onClick={() => {
                setValue(option.value)
                setOpen(false)
              }}
            >
              {option.label}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  )
}`

const afterCode = `<div className="select-field">
  <label className="select-field-label" htmlFor="edition-base">
    Edition
  </label>
  <select id="edition-base" className="base-select" name="edition" defaultValue="night">
    <option value="night">Night</option>
    <option value="morning">Morning</option>
    <option value="weekend">Weekend</option>
    <option value="archive">Archive</option>
  </select>
</div>

/* Server Component. No handlers, no "use client".
   The rules outside @supports style an ordinary select.
   base-select opts the control and ::picker(select) into the
   customizable select, and it is dropped where the value is unknown.
   https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/appearance */
.base-select {
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  color-scheme: dark;
}

@supports (appearance: base-select) {
  .base-select,
  .base-select::picker(select) {
    appearance: base-select;
  }

  .base-select:open {
    border-color: var(--color-accent);
  }

  .base-select::picker-icon {
    content: '';
    border-right: 2px solid var(--color-accent);
    border-bottom: 2px solid var(--color-accent);
    rotate: 45deg;
  }

  .base-select:open::picker-icon {
    rotate: 225deg;
  }

  .base-select::picker(select) {
    position-area: block-end span-inline-end;
    position-try-order: normal;
    position-try-fallbacks: flip-block;
    border: 1px solid var(--color-border);
    border-radius: 0.75rem;
    background-color: var(--color-surface-elevated);
    box-shadow: 0 16px 40px rgb(0 0 0 / 45%);
  }

  .base-select option:checked,
  .base-select option::checkmark {
    color: var(--color-accent);
  }
}`

export default function CustomSelectPage() {
  return (
    <FeatureTemplate
      title="Custom Select"
      before="react-select"
      after="appearance: base-select"
      lead="Style a native select in CSS — no react-select."
      description="A styled menu that is still a select. The same job as react-select, without a client component, and without a second keyboard or screen-reader implementation."
      beforeDemo={
        <div className="select-demo">
          <ScriptedSelect />
          <p className="select-demo-note">
            Client Component. A click stores open in state, and a key listener moves a highlight.
            Nothing works until the file hydrates. There is no typeahead, arrows do nothing while
            the list is closed, and the value is not a form field. This is the small version of the
            pattern. The bundle figure below is react-select, which is what teams usually ship.
          </p>
        </div>
      }
      afterDemo={
        <div className="select-demo">
          <div className="select-field">
            <label className="select-field-label" htmlFor="edition-base">
              Edition
            </label>
            <select id="edition-base" className="base-select" name="edition" defaultValue="night">
              {editionOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <p className="select-demo-note">
            Server Component. This is a <code>select</code>. Arrow keys, typeahead, and the screen
            reader mapping stay with the browser. React does not handle the click.{' '}
            <Source href={selectDocs}>appearance: base-select</Source> and{' '}
            <Source href={pickerDocs}>::picker(select)</Source> paint the control and the menu where
            they are supported. The menu prefers to open below the control and flips when that side
            does not have room. Where the opt-in is missing, the same element is the
            operating-system select, including the phone picker.
          </p>
        </div>
      }
      beforeCode={beforeCode}
      afterCode={afterCode}
      costs={{
        beforeSize: 'react-select 29.1 KB',
        afterSize: '0 KB JS',
        beforeINP: 'after hydration',
        afterINP: 'no React work',
        note: '29.1 KB is Bundlephobia’s minified-and-gzipped size for react-select 5.10.2, measured November 2026. The gzipped byte count is 29,804. It is a synthetic default-entry bundle, so an app’s real output will differ, and it is not the size of the list on the left. That demo is smaller and still has to be a Client Component. 0 KB is the open, close, and styling behavior only: the control is a select element, and the page stylesheet still downloads. INP was not lab-measured on this page. The select never enters React. The scripted click runs only after hydration.',
      }}
      browserSupport={{
        chrome: '135+',
        firefox: 'not shipped',
        safari: '27+',
        note: (
          <>
            These versions are <Source href={selectDocs}>appearance: base-select</Source> (
            <Source href={selectSupport}>Can I use</Source>,{' '}
            <Source href={selectGuide}>MDN’s customizable select guide</Source>).{' '}
            <Source href={selectSupport}>Chrome 135, Edge 135, and Safari 27</Source> ship it.
            Safari on iOS 27 matches Safari. <Source href={selectSupport}>Can I use</Source> puts
            global usage at 76.02%, and lists Samsung Internet 29 and later as supported.{' '}
            <Source href={selectBaseline}>The customizable select group</Source> is Limited
            availability, not Baseline. The explorer says Baseline has been blocked since September
            2026 by Firefox, and it lists Firefox as not supported.{' '}
            <Source href={pickerDocs}>::picker(select)</Source> matches that set: Chrome 135, Safari
            27, and no Firefox. <Source href={pickerIconDocs}>::picker-icon</Source> and{' '}
            <Source href={checkmarkDocs}>::checkmark</Source> are in the same group. MDN lists them
            from Chrome 133 and Safari 27, and not in Firefox. They do nothing until the select opts
            in, so this page treats Chrome 135 as the start. Firefox 149 and later carry an
            incomplete <Source href={selectDocs}>base-select</Source> behind{' '}
            <Source href={firefoxExperimental}>
              dom.select.customizable_select.enabled and layout.css.appearance-base.enabled
            </Source>
            . Both are off by default (<Source href={selectSupport}>Can I use</Source>,{' '}
            <Source href={firefoxBug}>bug 1974787</Source>). MDN says that build can style the
            select element only, and that <Source href={pickerDocs}>::picker(select)</Source>{' '}
            styling is still to come. The ::picker() table lists Firefox as not supported. This page
            does not turn the preferences on. A Firefox reader gets the operating-system select.
            Opting in drops three platform behaviors (<Source href={selectDocs}>MDN</Source>,{' '}
            <Source href={chromeSelect}>Chrome</Source>): the menu does not use the mobile
            operating-system picker, it does not draw outside the browser pane, and the closed
            control is no longer sized to the longest option. Keyboard operation and the
            accessibility mapping stay on the select element.{' '}
            <Source href={pickerIconDocs}>::picker-icon</Source> and{' '}
            <Source href={checkmarkDocs}>::checkmark</Source> are not in the accessibility tree.
            This page recolors the checkmark and draws the arrow with borders, so a screen reader
            does not announce either change. Without support, the appearance declaration is ignored.
            The element is still a select, with the platform menu.
          </>
        ),
      }}
      verdict={
        <>
          <p>
            Ship the styled menu when the audience is on{' '}
            <Source href={selectSupport}>
              Chrome 135, Edge 135, and Safari 27, including Safari on iOS 27
            </Source>
            . The page that renders the select stays a Server Component. The control works from the
            first HTML, including before any client bundle arrives. A screen reader talks to a
            select. Arrow keys and typeahead are the browser’s, not code this page shipped.
          </p>
          <p>
            Keep <Source href={selectBundle}>react-select</Source> when you still support Firefox,
            Safari 26, or iOS 26 and the closed control has to look the same there. Also keep it
            when an option needs a search field, a multi-select with tags, or a list loaded from the
            network. Those are library behavior. This select is one value, chosen from options that
            are in the HTML.
          </p>
          <p>
            On a phone that supports base-select, the menu is the web picker, not the
            operating-system wheel (<Source href={chromeSelect}>Chrome</Source>). If that wheel is
            the requirement, leave appearance alone and accept the native control. react-select
            never uses the wheel either. It buys the custom menu with a client bundle that is idle
            until hydration. CSS buys <Source href={pickerDocs}>::picker(select)</Source> and leaves
            everyone else on the platform select, which still types ahead, still submits with the
            form, and still reads correctly. Pick the gap you can live with.
          </p>
        </>
      }
    />
  )
}

export const metadata: Metadata = {
  title: 'Custom Select | CSS-Only Showcase',
  description:
    'Replace react-select with appearance: base-select and ::picker(select). The control stays a native select, including where the new picker is unsupported.',
}
