import { useState } from 'react';
import { DEFAULT_MAX_TASKS, TASK_STATUSES } from '../../data/constants.js';

const PREVIEW_LIMIT = 3;

function parseValidMaxTasks(value) {
  const trimmed = String(value).trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }
  const parsed = Number.parseInt(trimmed, 10);
  return parsed >= 1 ? String(parsed) : null;
}

function normalizeText(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function ChevronIcon({ isRotated }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`task-filters__chevron ${isRotated ? 'is-rotated' : ''}`}
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function FilterSection({ title, defaultOpen = true, children }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className="task-filters__section">
      <button
        type="button"
        className="task-filters__section-header"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        <span>{title}</span>
        <ChevronIcon isRotated={isOpen} />
      </button>

      <div
        className={`task-filters__section-collapse ${isOpen ? 'is-open' : ''}`}
      >
        <div className="task-filters__collapse-inner">
          <div className="task-filters__section-content">{children}</div>
        </div>
      </div>
    </section>
  );
}

function CheckboxFilterGroup({
  title,
  items,
  selectedItems,
  onToggle,
  capitalize = false,
  searchQuery = '',
  onSearchChange,
  searchPlaceholder = '',
  emptyMessage = 'Nenhuma opção encontrada.',
}) {
  const [showAll, setShowAll] = useState(false);
  const isSearchable = typeof onSearchChange === 'function';
  const normalizedQuery = isSearchable ? normalizeText(searchQuery.trim()) : '';

  const matchedItems = normalizedQuery
    ? items.filter((item) => normalizeText(item).includes(normalizedQuery))
    : items;

  const orderedItems = isSearchable
    ? [...matchedItems].sort((a, b) => {
        const aSelected = selectedItems.includes(a) ? 1 : 0;
        const bSelected = selectedItems.includes(b) ? 1 : 0;
        if (aSelected !== bSelected) {
          return bSelected - aSelected;
        }
        return a.localeCompare(b, 'pt');
      })
    : matchedItems;

  const selectedVisibleCount = isSearchable
    ? orderedItems.filter((item) => selectedItems.includes(item)).length
    : 0;
  const collapsedLimit = Math.max(PREVIEW_LIMIT, selectedVisibleCount);
  const canExpand = !normalizedQuery && orderedItems.length > collapsedLimit;
  const visibleItems =
    canExpand && !showAll ? orderedItems.slice(0, collapsedLimit) : orderedItems;

  return (
    <FilterSection title={title}>
      {isSearchable && (
        <div className="task-filters__search">
          <input
            type="text"
            className="task-filters__input task-filters__input--search"
            aria-label={searchPlaceholder || `Procurar em ${title}`}
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="task-filters__search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Limpar pesquisa"
            >
              &times;
            </button>
          )}
        </div>
      )}

      {visibleItems.length === 0 ? (
        <p className="task-filters__empty">{emptyMessage}</p>
      ) : (
        <div className="task-filters__options">
          {visibleItems.map((item) => (
            <label key={item} className="task-filters__checkbox">
              <input
                type="checkbox"
                checked={selectedItems.includes(item)}
                onChange={() => onToggle?.(item)}
              />
              <span className={capitalize ? 'task-filters__status-label' : ''}>
                {item}
              </span>
            </label>
          ))}
        </div>
      )}

      {canExpand && (
        <button
          type="button"
          className="task-filters__more"
          onClick={() => setShowAll((prev) => !prev)}
        >
          {showAll ? 'Ver menos' : 'Ver tudo'}
        </button>
      )}
    </FilterSection>
  );
}

function TaskFilters({
  departments = [],
  assignees = [],
  selectedDepartments = [],
  selectedAssignees = [],
  selectedStatuses = [],
  maxTasks = DEFAULT_MAX_TASKS,
  onToggleDepartment,
  onToggleAssignee,
  onToggleStatus,
  onMaxTasksChange,
  onClearFilters,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [assigneeQuery, setAssigneeQuery] = useState('');
  const [draftMaxTasks, setDraftMaxTasks] = useState(maxTasks);
  const [prevMaxTasks, setPrevMaxTasks] = useState(maxTasks);

  if (maxTasks !== prevMaxTasks) {
    setPrevMaxTasks(maxTasks);
    setDraftMaxTasks(maxTasks);
  }

  const activeCount =
    selectedDepartments.length +
    selectedAssignees.length +
    selectedStatuses.length +
    (maxTasks !== DEFAULT_MAX_TASKS ? 1 : 0);
  const hasActiveFilters = activeCount > 0;

  function commitMaxTasks() {
    const valid = parseValidMaxTasks(draftMaxTasks);
    if (valid) {
      setDraftMaxTasks(valid);
      if (valid !== maxTasks) {
        onMaxTasksChange?.(valid);
      }
    } else {
      setDraftMaxTasks(maxTasks);
    }
  }

  function handleMaxTasksKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      event.currentTarget.blur();
    }
  }

  function handleClearAll() {
    setAssigneeQuery('');
    setDraftMaxTasks(DEFAULT_MAX_TASKS);
    onClearFilters?.();
  }

  return (
    <aside className="task-filters" aria-label="Filtros de tarefas">
      <div className="task-filters__header">
        <div className="task-filters__title-row">
          <h2>Filtros</h2>
          {hasActiveFilters && (
            <span className="task-filters__badge">{activeCount}</span>
          )}
        </div>

        <button
          type="button"
          className="task-filters__clear"
          onClick={handleClearAll}
          disabled={!hasActiveFilters && !assigneeQuery}
        >
          Limpar
        </button>
      </div>

      <div className={`task-filters__collapse ${isExpanded ? 'is-open' : ''}`}>
        <div className="task-filters__collapse-inner">
          <div className="task-filters__body">
            <FilterSection title="Tarefas por página">
              <input
                id="filter-max-tasks"
                aria-label="Quantidade de tarefas por página"
                className="task-filters__input"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                value={draftMaxTasks}
                onChange={(e) => setDraftMaxTasks(e.target.value)}
                onBlur={commitMaxTasks}
                onKeyDown={handleMaxTasksKeyDown}
              />
            </FilterSection>

            <CheckboxFilterGroup
              title="Departamentos"
              items={departments}
              selectedItems={selectedDepartments}
              onToggle={onToggleDepartment}
            />

            <CheckboxFilterGroup
              title="Responsável"
              items={assignees}
              selectedItems={selectedAssignees}
              onToggle={onToggleAssignee}
              searchQuery={assigneeQuery}
              onSearchChange={setAssigneeQuery}
              searchPlaceholder="Procurar responsável..."
              emptyMessage="Nenhum responsável encontrado."
            />

            <CheckboxFilterGroup
              title="Estado"
              items={TASK_STATUSES}
              selectedItems={selectedStatuses}
              onToggle={onToggleStatus}
              capitalize
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        className="task-filters__toggle"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        aria-label={isExpanded ? 'Ocultar filtros' : 'Mostrar filtros'}
      >
        <ChevronIcon isRotated={isExpanded} />
      </button>
    </aside>
  );
}

export default TaskFilters;
