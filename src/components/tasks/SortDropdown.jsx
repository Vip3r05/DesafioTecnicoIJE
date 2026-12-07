import { useEffect, useRef } from 'react';
import { SORT_OPTIONS } from '../../data/constants.js';
import { useClosingTransition } from '../../hooks/useClosingTransition.js';
import { CheckIcon, ChevronIcon } from '../layout/Icons.jsx';

function SortDropdown({ value, onChange }) {
  const { isOpen, isClosing, open, close } = useClosingTransition();
  const containerRef = useRef(null);
  const triggerRef = useRef(null);

  const selectedOption =
    SORT_OPTIONS.find((option) => option.value === value) ?? SORT_OPTIONS[0];
  const isExpanded = isOpen && !isClosing;

  useEffect(() => {
    if (!isExpanded) {
      return undefined;
    }

    function handleMouseDown(event) {
      if (!containerRef.current?.contains(event.target)) {
        close();
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        triggerRef.current?.focus();
      }
    }

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isExpanded, close]);

  function handleSelect(optionValue) {
    onChange?.(optionValue);
    close();
    triggerRef.current?.focus();
  }

  function handleToggle() {
    if (isExpanded) {
      close();
    } else {
      open();
    }
  }

  return (
    <div ref={containerRef} className="task-sort__dropdown">
      <button
        ref={triggerRef}
        id="task-sort-select"
        type="button"
        className={`task-sort__trigger ${isExpanded ? 'is-open' : ''}`.trim()}
        aria-labelledby="task-sort-label task-sort-value"
        aria-haspopup="listbox"
        aria-expanded={isExpanded}
        onClick={handleToggle}
      >
        <span id="task-sort-value">{selectedOption.label}</span>
        <ChevronIcon
          size={15}
          strokeWidth={2.2}
          className={`task-sort__chevron ${isExpanded ? 'is-rotated' : ''}`.trim()}
        />
      </button>

      {isOpen && (
        <ul
          className={`task-sort__menu ${isClosing ? 'is-closing' : ''}`.trim()}
          role="listbox"
          aria-labelledby="task-sort-label"
        >
          {SORT_OPTIONS.map((option) => {
            const isSelected = option.value === value;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  className={`task-sort__option ${
                    isSelected ? 'is-selected' : ''
                  }`.trim()}
                  onClick={() => handleSelect(option.value)}
                >
                  <span>{option.label}</span>
                  {isSelected && <CheckIcon />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default SortDropdown;
