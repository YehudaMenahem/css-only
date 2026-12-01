import type { CSSProperties } from 'react'
import { ringLabels, spreadLabels, staggerNotes } from './items'

type IndexedStyle = CSSProperties & {
  '--i': number
  '--n': number
}

function indexedStyle(index: number, count: number): IndexedStyle {
  return { '--i': index, '--n': count }
}

export function IndexedDemos() {
  return (
    <div className="sibling-demo sibling-demo-js">
      <div className="sibling-example">
        <p className="sibling-kicker">Staggered delay</p>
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
      </div>

      <div className="sibling-example">
        <p className="sibling-kicker">Even widths</p>
        <ul className="sibling-spread" aria-label="JavaScript even widths">
          {spreadLabels.map((label, index) => (
            <li
              key={label}
              className="sibling-spread-item"
              style={indexedStyle(index, spreadLabels.length)}
            >
              {label}
            </li>
          ))}
        </ul>
      </div>

      <div className="sibling-example">
        <p className="sibling-kicker">Circle</p>
        <ul className="sibling-ring" aria-label="JavaScript circle">
          {ringLabels.map((label, index) => (
            <li
              key={label}
              className="sibling-ring-item"
              style={indexedStyle(index, ringLabels.length)}
            >
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
