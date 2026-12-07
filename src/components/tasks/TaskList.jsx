import {
  DEFAULT_SORT_BY,
  DEFAULT_SORT_DIRECTION,
  STATUS_MODIFIER_MAP,
  TASK_STATUSES,
} from '../../data/constants.js';
import { SortOrderIcon } from '../layout/Icons.jsx';
import SortDropdown from './SortDropdown.jsx';
import TaskCard from './TaskCard.jsx';

function TaskList({
  tasks = [],
  filteredCount = 0,
  totalCount = 0,
  currentPage = 1,
  totalPages = 1,
  sortBy = DEFAULT_SORT_BY,
  sortDirection = DEFAULT_SORT_DIRECTION,
  onSortByChange,
  onToggleSortDirection,
  onPageChange,
  onEditTask,
  onCreateTask,
}) {
  const countLabel =
    filteredCount !== totalCount
      ? `Total: ${filteredCount} / ${totalCount}`
      : `Total: ${totalCount}`;

  const isDescending = sortDirection === 'desc';
  const directionText = isDescending ? 'Decrescente' : 'Crescente';
  const directionLabel = isDescending
    ? 'Ordem decrescente (clicar para mudar para crescente)'
    : 'Ordem crescente (clicar para mudar para decrescente)';

  return (
    <section className="task-list" aria-label="Lista de tarefas">
      <div className="task-list__header">
        <div className="task-list__title-group">
          <h2>Tarefas</h2>
          <ul className="task-legend" aria-label="Legenda de estados">
            {TASK_STATUSES.map((status) => (
              <li key={status} className="task-legend__item">
                <span
                  className={`task-legend__dot task-legend__dot--${STATUS_MODIFIER_MAP[status] ?? 'todo'}`}
                  aria-hidden="true"
                />
                <span>{status}</span>
              </li>
            ))}
          </ul>
        </div>
        <span className="task-list__count">{countLabel}</span>
      </div>

      <div className="task-list__actions">
        <button
          type="button"
          className="btn btn--primary task-list__add-btn"
          onClick={onCreateTask}
        >
          + Nova tarefa
        </button>

        <div className="task-sort">
          <span id="task-sort-label" className="task-sort__label">
            Ordenar por:
          </span>
          <SortDropdown value={sortBy} onChange={onSortByChange} />
          <button
            type="button"
            className="task-sort__dir-btn"
            onClick={onToggleSortDirection}
            aria-label={directionLabel}
            title={directionLabel}
          >
            <SortOrderIcon isDescending={isDescending} />
            <span>{directionText}</span>
          </button>
        </div>
      </div>

      {tasks.length === 0 ? (
        <div className="task-list__empty">
          <p>Nenhuma tarefa encontrada.</p>
          <span>
            Experimenta limpar os filtros ou criar uma nova tarefa.
          </span>
        </div>
      ) : (
        <>
          <ul className="task-list__items">
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} onEdit={onEditTask} />
            ))}
          </ul>

          {totalPages > 1 && (
            <nav className="task-pagination" aria-label="Paginação de tarefas">
              <button
                type="button"
                className="btn btn--outline task-pagination__btn"
                onClick={() => onPageChange?.(currentPage - 1)}
                disabled={currentPage <= 1}
              >
                &larr; Anterior
              </button>

              <span className="task-pagination__info">
                Página {currentPage} de {totalPages}
              </span>

              <button
                type="button"
                className="btn btn--outline task-pagination__btn"
                onClick={() => onPageChange?.(currentPage + 1)}
                disabled={currentPage >= totalPages}
              >
                Seguinte &rarr;
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}

export default TaskList;
