import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useClosingTransition } from '../../hooks/useClosingTransition.js';
import { normalizeText } from '../../utils/taskUtils.js';

function AssigneeInput({
  id,
  value,
  assignees = [],
  invalid = false,
  onChange,
}) {
  const { isOpen, isClosing, open, close } = useClosingTransition();
  const [activeIndex, setActiveIndex] = useState(-1);
  const [position, setPosition] = useState({ left: 0, top: 0, width: 0 });
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const suggestions = useMemo(() => {
    const query = normalizeText(value.trim());
    const matches = query
      ? assignees.filter((name) => normalizeText(name).includes(query))
      : assignees;

    if (
      matches.length === 1 &&
      normalizeText(matches[0]) === query &&
      matches[0] === value.trim()
    ) {
      return [];
    }
    return matches;
  }, [assignees, value]);

  const [renderedSuggestions, setRenderedSuggestions] = useState([]);
  const isActive = isOpen && !isClosing && suggestions.length > 0;

  useEffect(() => {
    if (suggestions.length > 0) {
      setRenderedSuggestions(suggestions);
    } else if (isOpen && !isClosing) {
      close();
    }
  }, [suggestions, isOpen, isClosing, close]);

  const showSuggestions = isOpen && renderedSuggestions.length > 0;

  const updatePosition = useCallback(() => {
    const input = inputRef.current;
    if (!input) {
      return;
    }
    const rect = input.getBoundingClientRect();
    setPosition({
      left: rect.left,
      top: rect.bottom + 4,
      width: rect.width,
    });
  }, []);

  useEffect(() => {
    if (!isActive) {
      return undefined;
    }

    updatePosition();

    function handleMouseDown(event) {
      if (
        inputRef.current?.contains(event.target) ||
        listRef.current?.contains(event.target)
      ) {
        return;
      }
      close();
      setActiveIndex(-1);
    }

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isActive, close, updatePosition]);

  function selectSuggestion(name) {
    onChange(name);
    close();
    setActiveIndex(-1);
  }

  function handleInputChange(event) {
    onChange(event.target.value);
    open();
    setActiveIndex(-1);
  }

  function handleKeyDown(event) {
    if (!isActive) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) =>
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
      return;
    }

    if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault();
      selectSuggestion(suggestions[activeIndex]);
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
      setActiveIndex(-1);
    }
  }

  return (
    <div className="task-form__autocomplete">
      <input
        ref={inputRef}
        id={id}
        type="text"
        maxLength={80}
        placeholder="Ex.: Ana Silva"
        autoComplete="off"
        data-lpignore="true"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={isActive}
        aria-controls={showSuggestions ? `${id}-suggestions` : undefined}
        value={value}
        onFocus={() => {
          updatePosition();
          if (suggestions.length > 0) {
            open();
          }
        }}
        onBlur={() => {
          close();
          setActiveIndex(-1);
        }}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        aria-invalid={invalid}
        required
      />

      {showSuggestions &&
        createPortal(
          <ul
            ref={listRef}
            id={`${id}-suggestions`}
            className={`task-form__suggestions ${
              isClosing ? 'is-closing' : ''
            }`.trim()}
            role="listbox"
            style={{
              left: `${position.left}px`,
              top: `${position.top}px`,
              width: `${position.width}px`,
            }}
          >
            {renderedSuggestions.map((name, index) => (
              <li
                key={name}
                role="option"
                aria-selected={index === activeIndex}
              >
                <button
                  type="button"
                  tabIndex={-1}
                  ref={(el) => {
                    if (index === activeIndex && el) {
                      el.scrollIntoView({ block: 'nearest' });
                    }
                  }}
                  className={`task-form__suggestion ${
                    index === activeIndex ? 'is-active' : ''
                  }`.trim()}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectSuggestion(name)}
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>,
          document.body
        )}
    </div>
  );
}

export default AssigneeInput;
