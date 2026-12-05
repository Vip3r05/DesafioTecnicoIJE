import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { handleFocusTrapTab } from '../../utils/focusUtils.js';
import {
  formatDeadline,
  getTodayIsoDate,
  toIsoDate,
} from '../../utils/taskUtils.js';

const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

const SHORTCUT_PRESETS = {
  future: [
    { label: 'Hoje', days: 0 },
    { label: 'Amanhã', days: 1 },
    { label: 'Daqui a 7 dias', days: 7 },
    { label: 'Daqui a 1 mês', days: 30 },
  ],
  past: [
    { label: 'Hoje', days: 0 },
    { label: 'Ontem', days: -1 },
    { label: 'Há 3 dias', days: -3 },
    { label: 'Há 7 dias', days: -7 },
  ],
};

function parseIsoYearMonth(iso) {
  if (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [year, month] = iso.split('-').map(Number);
    return { year, month: month - 1 };
  }
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

function addDaysIso(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

function buildMonthCells(year, month) {
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Array(startOffset).fill(null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day));
  }
  return cells;
}

function DatePicker({
  id,
  value = '',
  onChange,
  disabled = false,
  invalid = false,
  tabIndex = 0,
  placeholder = 'dd/mm/aaaa',
  preset = 'future',
  shortcuts,
}) {
  const activeShortcuts =
    shortcuts ?? SHORTCUT_PRESETS[preset] ?? SHORTCUT_PRESETS.future;
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState(() => parseIsoYearMonth(value));
  const [position, setPosition] = useState({ left: 0, bottom: 0 });
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);

  if (disabled && isOpen) {
    setIsOpen(false);
  }

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) {
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const maxW = window.innerWidth <= 600 ? 320 : 400;
    const popoverWidth = Math.min(maxW, window.innerWidth - 32);
    const left = Math.max(
      16,
      Math.min(rect.left, window.innerWidth - popoverWidth - 16)
    );
    const bottom = Math.max(16, window.innerHeight - rect.top + 6);

    setPosition({ left, bottom });
  }, []);

  const closePopover = useCallback((restoreFocus = false) => {
    setIsOpen(false);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  function toggleOpen() {
    if (disabled) {
      return;
    }

    if (isOpen) {
      closePopover();
      return;
    }

    setView(parseIsoYearMonth(value));
    updatePosition();
    setIsOpen(true);
  }

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    popoverRef.current?.focus();

    function handleMouseDown(event) {
      const target = event.target;
      if (
        popoverRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      closePopover();
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closePopover(true);
        return;
      }

      if (event.key === 'Tab') {
        event.stopPropagation();
        handleFocusTrapTab(event, popoverRef.current);
      }
    }

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen, closePopover, updatePosition]);

  const cells = useMemo(
    () => buildMonthCells(view.year, view.month),
    [view.year, view.month]
  );
  const todayIso = getTodayIsoDate();

  function shiftMonth(delta) {
    setView((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  function selectDate(iso) {
    onChange?.(iso);
    closePopover(true);
  }

  return (
    <div className="date-picker">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={`date-picker__trigger ${isOpen ? 'is-open' : ''} ${
          value ? '' : 'is-placeholder'
        }`.trim()}
        onClick={toggleOpen}
        disabled={disabled}
        tabIndex={tabIndex}
        aria-invalid={invalid || undefined}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <span>{value ? formatDeadline(value) : placeholder}</span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
          <line x1="16" x2="16" y1="2" y2="6" />
          <line x1="8" x2="8" y1="2" y2="6" />
          <line x1="3" x2="21" y1="10" y2="10" />
        </svg>
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={popoverRef}
            className="date-picker__popover"
            style={{ left: `${position.left}px`, bottom: `${position.bottom}px` }}
            role="dialog"
            aria-label="Selecionar data"
            tabIndex={-1}
          >
            <div className="date-picker__shortcuts">
              {activeShortcuts.map((item) => {
                const targetIso = addDaysIso(item.days);
                return (
                  <button
                    key={item.label}
                    type="button"
                    className={`date-picker__shortcut ${
                      value === targetIso ? 'is-active' : ''
                    }`.trim()}
                    onClick={() => selectDate(targetIso)}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="date-picker__calendar">
              <div className="date-picker__header">
                <button
                  type="button"
                  className="date-picker__nav"
                  onClick={() => shiftMonth(-1)}
                  aria-label="Mês anterior"
                >
                  &lsaquo;
                </button>
                <span className="date-picker__month">
                  {MONTHS[view.month]} {view.year}
                </span>
                <button
                  type="button"
                  className="date-picker__nav"
                  onClick={() => shiftMonth(1)}
                  aria-label="Mês seguinte"
                >
                  &rsaquo;
                </button>
              </div>

              <div className="date-picker__weekdays">
                {WEEKDAYS.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>

              <div className="date-picker__days">
                {cells.map((dateObj, index) => {
                  if (!dateObj) {
                    return <span key={`empty-${index}`} />;
                  }

                  const iso = toIsoDate(dateObj);
                  const isSelected = iso === value;
                  const isToday = iso === todayIso;
                  const isWeekend =
                    dateObj.getDay() === 0 || dateObj.getDay() === 6;

                  return (
                    <button
                      key={iso}
                      type="button"
                      className={`date-picker__day ${
                        isSelected ? 'is-selected' : ''
                      } ${isToday ? 'is-today' : ''} ${
                        isWeekend ? 'is-weekend' : ''
                      }`.trim()}
                      onClick={() => selectDate(iso)}
                    >
                      {dateObj.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export default DatePicker;
