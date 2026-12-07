import { STATUS_MODIFIER_MAP } from '../../data/constants.js';
import { formatDeadline, getTaskDelayStatus } from '../../utils/taskUtils.js';
import { EditIcon } from '../layout/Icons.jsx';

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
  const statusModifier = STATUS_MODIFIER_MAP[task.status] ?? 'todo';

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
          <EditIcon />
        </button>
      </div>
    </li>
  );
}

export default TaskCard;
