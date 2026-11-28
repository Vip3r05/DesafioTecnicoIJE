import { useState } from 'react';
import { TASK_STATUSES } from '../../data/constants.js';

function TaskFilters({
  departments = [],
  selectedDepartments = [],
  selectedStatuses = [],
  maxTasks = '10',
  onToggleDepartment,
  onToggleStatus,
  onMaxTasksChange,
  onClearFilters,
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  const activeCount =
    selectedDepartments.length +
    selectedStatuses.length +
    (maxTasks !== '10' ? 1 : 0);
  const hasActiveFilters = activeCount > 0;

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
          onClick={onClearFilters}
          disabled={!hasActiveFilters}
        >
          Limpar
        </button>
      </div>

      <div className={`task-filters__collapse ${isExpanded ? 'is-open' : ''}`}>
        <div className="task-filters__collapse-inner">
          <div className="task-filters__body">
            <fieldset className="task-filters__group">
              <legend>Lista Tarefas</legend>
              <select
                id="filter-max-tasks"
                aria-label="Quantidade de tarefas a mostrar"
                className="task-filters__select"
                value={maxTasks}
                onChange={(e) => onMaxTasksChange?.(e.target.value)}
              >
                <option value="all">Todas</option>
                <option value="3">3 tarefas</option>
                <option value="5">5 tarefas</option>
                <option value="10">10 tarefas</option>
                <option value="20">20 tarefas</option>
              </select>
            </fieldset>

            <fieldset className="task-filters__group">
              <legend>Departamentos</legend>
              <div className="task-filters__options">
                {departments.map((dept) => (
                  <label key={dept} className="task-filters__checkbox">
                    <input
                      type="checkbox"
                      checked={selectedDepartments.includes(dept)}
                      onChange={() => onToggleDepartment?.(dept)}
                    />
                    <span>{dept}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="task-filters__group">
              <legend>Estado</legend>
              <div className="task-filters__options">
                {TASK_STATUSES.map((status) => (
                  <label key={status} className="task-filters__checkbox">
                    <input
                      type="checkbox"
                      checked={selectedStatuses.includes(status)}
                      onChange={() => onToggleStatus?.(status)}
                    />
                    <span className="task-filters__status-label">{status}</span>
                  </label>
                ))}
              </div>
            </fieldset>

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
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={isExpanded ? 'is-rotated' : ''}
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
    </aside>
  );
}

export default TaskFilters;
