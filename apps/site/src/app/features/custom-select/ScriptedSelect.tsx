'use client'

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

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        const next = Math.min(editionOptions.length - 1, activeRef.current + 1)
        activeRef.current = next
        setActive(next)
        return
      }

      if (event.key === 'ArrowUp') {
        event.preventDefault()
        const next = Math.max(0, activeRef.current - 1)
        activeRef.current = next
        setActive(next)
        return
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

  const showList = () => {
    activeRef.current = selectedIndex
    setActive(selectedIndex)
    setOpen(true)
  }

  return (
    <div className="select-field scripted-select" ref={rootRef} data-open={open ? 'true' : 'false'}>
      <span className="select-field-label" id={`${id}-label`}>
        Edition
      </span>
      <button
        type="button"
        className="scripted-select-button"
        aria-labelledby={`${id}-label ${id}-value`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-option-${active}` : undefined}
        onClick={() => {
          if (open) {
            setOpen(false)
            return
          }
          showList()
        }}
        onKeyDown={(event) => {
          if (open) return
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
          event.preventDefault()
          showList()
        }}
      >
        <span id={`${id}-value`}>{selected.label}</span>
        <span className="scripted-select-icon" aria-hidden="true" />
      </button>
      {open ? (
        <ul id={`${id}-list`} className="scripted-select-list" role="listbox" aria-label="Edition">
          {editionOptions.map((option, index) => (
            <li
              key={option.value}
              id={`${id}-option-${index}`}
              role="option"
              aria-selected={option.value === value}
              className="scripted-select-option"
              data-active={index === active ? 'true' : 'false'}
              onClick={() => {
                setValue(option.value)
                activeRef.current = index
                setActive(index)
                setOpen(false)
              }}
            >
              {option.label}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
