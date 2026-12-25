import { useEffect, useRef, useState } from 'react'

function DropdownSelect({ id, options, value, onChange, required = false }) {
  const [isOpen, setIsOpen] = useState(false)
  const selectedIndex = Math.max(
    options.findIndex((option) => option.value === value),
    0,
  )
  const [activeIndex, setActiveIndex] = useState(selectedIndex)
  const rootRef = useRef(null)
  const listboxId = `${id}-options`

  useEffect(() => {
    if (!isOpen) return undefined

    function handleOutsidePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handleOutsidePointerDown)
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown)
    }
  }, [isOpen])

  function chooseOption(index) {
    onChange(options[index].value)
    setIsOpen(false)
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!isOpen) {
        setActiveIndex(selectedIndex)
        setIsOpen(true)
      } else {
        setActiveIndex((index) => Math.min(index + 1, options.length - 1))
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!isOpen) {
        setActiveIndex(selectedIndex)
        setIsOpen(true)
      } else {
        setActiveIndex((index) => Math.max(index - 1, 0))
      }
    } else if (event.key === 'Home' && isOpen) {
      event.preventDefault()
      setActiveIndex(0)
    } else if (event.key === 'End' && isOpen) {
      event.preventDefault()
      setActiveIndex(options.length - 1)
    } else if (event.key === 'Escape' && isOpen) {
      event.preventDefault()
      setIsOpen(false)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (isOpen) {
        chooseOption(activeIndex)
      } else {
        setActiveIndex(selectedIndex)
        setIsOpen(true)
      }
    }
  }

  const selectedOption = options[selectedIndex]

  return (
    <div className="dropdown-select" ref={rootRef}>
      <button
        id={id}
        type="button"
        className="dropdown-trigger"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listboxId : undefined}
        aria-activedescendant={isOpen ? `${listboxId}-${activeIndex}` : undefined}
        aria-required={required || undefined}
        onClick={() => {
          if (isOpen) {
            setIsOpen(false)
          } else {
            setActiveIndex(selectedIndex)
            setIsOpen(true)
          }
        }}
        onKeyDown={handleKeyDown}
        onBlur={(event) => {
          if (!rootRef.current?.contains(event.relatedTarget)) {
            setIsOpen(false)
          }
        }}
      >
        <span>{selectedOption.label}</span>
        <span className="dropdown-chevron" aria-hidden="true" />
      </button>
      {isOpen && (
        <ul
          id={listboxId}
          className="dropdown-list"
          role="listbox"
          aria-labelledby={id}
        >
          {options.map((option, index) => (
            <li
              id={`${listboxId}-${index}`}
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              className={`dropdown-option${activeIndex === index ? ' active' : ''}`}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => chooseOption(index)}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default DropdownSelect
