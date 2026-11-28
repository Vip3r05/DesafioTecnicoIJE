import { formatDeadline, getTaskDelayStatus } from '../../utils/taskUtils.js';

const STATUS_CLASS_MAP = {
  'a fazer': 'todo',
  'em curso': 'in-progress',
  feito: 'done',
};

const DELAY_BADGE_MAP = {
  overdue: {
    label: 'Em atraso',
    className: 'task-badge--overdue',
  },
  'completed-late': {
    label: 'Feita em atraso',
    className: 'task-badge--completed-late',
  },
};

function TaskCard({ task, onEdit }) {
  const delayStatus = getTaskDelayStatus(task);
  const delayBadge = delayStatus ? DELAY_BADGE_MAP[delayStatus] : null;
  const statusModifier = STATUS_CLASS_MAP[task.status] ?? 'todo';

  return (
    <li className={`task-card task-card--${statusModifier}`}>
      <div className="task-card__main">
        <h3>{task.title}</h3>
        <p className="task-card__meta">
          <span>{task.department}</span>
          <span>·</span>
          <span>{task.assignee}</span>
          <span>·</span>
          <span>Prazo: {formatDeadline(task.deadline)}</span>
          <span>·</span>
          <span className="task-card__status">{task.status}</span>
        </p>
      </div>

      <div className="task-card__aside">
        {delayBadge && (
          <span className={`task-badge ${delayBadge.className}`}>
            {delayBadge.label}
          </span>
        )}

        <button
          type="button"
          className="btn-icon"
          onClick={() => onEdit?.(task)}
          aria-label={`Editar tarefa ${task.title}`}
          title="Editar tarefa"
        >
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
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
        </button>
      </div>
    </li>
  );
}

export default TaskCard;
