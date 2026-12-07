import { useState } from 'react';
import { DEPARTMENTS, TASK_STATUSES } from '../../data/constants.js';
import { getTodayIsoDate } from '../../utils/taskUtils.js';
import DatePicker from '../layout/DatePicker.jsx';
import Modal from '../layout/Modal.jsx';
import AssigneeInput from './AssigneeInput.jsx';

const FIELD_IDS = {
  title: 'task-title',
  department: 'task-department',
  assignee: 'task-assignee',
  deadline: 'task-deadline',
  completedAt: 'task-completed-at',
};

function validateForm(data) {
  const errors = {};

  if (!data.title.trim()) {
    errors.title = 'Indica o título da tarefa.';
  }
  if (!data.department) {
    errors.department = 'Seleciona um departamento.';
  }
  const trimmedAssignee = data.assignee.trim();
  if (!trimmedAssignee) {
    errors.assignee = 'Indica o responsável.';
  } else if (/\d/.test(trimmedAssignee)) {
    errors.assignee = 'O nome do responsável não pode conter números.';
  } else if (
    !/^[\p{L}\s'-]+$/u.test(trimmedAssignee) ||
    !/\p{L}/u.test(trimmedAssignee)
  ) {
    errors.assignee = 'Indica um nome válido (apenas letras).';
  }
  if (!data.deadline) {
    errors.deadline = 'Seleciona um prazo.';
  }
  if (data.status === 'feito' && !data.completedAt) {
    errors.completedAt = 'Seleciona a data de conclusão.';
  }

  return errors;
}

function RequiredMark() {
  return (
    <span className="task-form__required" aria-hidden="true">
      *
    </span>
  );
}

function FieldError({ message }) {
  if (!message) {
    return null;
  }

  return (
    <span className="task-form__field-error" role="alert">
      {message}
    </span>
  );
}

function buildInitialForm(task, departments) {
  if (task) {
    const status = task.status ?? TASK_STATUSES[0];
    return {
      title: task.title ?? '',
      department: task.department ?? departments[0] ?? '',
      assignee: task.assignee ?? '',
      deadline: task.deadline ?? '',
      status,
      completedAt:
        status === 'feito' ? task.completedAt || getTodayIsoDate() : '',
    };
  }

  return {
    title: '',
    department: departments[0] ?? '',
    assignee: '',
    deadline: '',
    status: TASK_STATUSES[0],
    completedAt: '',
  };
}

function TaskForm({
  task = null,
  departments = DEPARTMENTS,
  assignees = [],
  isClosing = false,
  onSubmit,
  onDelete,
  onCancel,
}) {
  const isEditing = Boolean(task);
  const [formData, setFormData] = useState(() =>
    buildInitialForm(task, departments)
  );
  const [fieldErrors, setFieldErrors] = useState({});

  function updateField(name, value) {
    setFormData((prev) => {
      if (name === 'status') {
        return {
          ...prev,
          status: value,
          completedAt:
            value === 'feito' ? prev.completedAt || getTodayIsoDate() : '',
        };
      }
      return { ...prev, [name]: value };
    });

    setFieldErrors((prev) => {
      if (!prev[name] && !(name === 'status' && value !== 'feito' && prev.completedAt)) {
        return prev;
      }
      const next = { ...prev };
      delete next[name];
      if (name === 'status' && value !== 'feito') {
        delete next.completedAt;
      }
      return next;
    });
  }

  function handleChange(event) {
    updateField(event.target.name, event.target.value);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const errors = validateForm(formData);
    const firstInvalidField = Object.keys(errors)[0];

    if (firstInvalidField) {
      setFieldErrors(errors);
      document.getElementById(FIELD_IDS[firstInvalidField])?.focus();
      return;
    }

    onSubmit({
      title: formData.title.trim(),
      department: formData.department,
      assignee: formData.assignee.trim(),
      deadline: formData.deadline,
      status: formData.status,
      completedAt: formData.status === 'feito' ? formData.completedAt : null,
    });
  }

  return (
    <Modal
      title={isEditing ? 'Editar Tarefa' : 'Nova Tarefa'}
      isClosing={isClosing}
      onClose={onCancel}
    >
      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="task-form__grid">
          <div
            className={`task-form__field task-form__field--full ${
              fieldErrors.title ? 'task-form__field--error' : ''
            }`.trim()}
          >
            <label htmlFor={FIELD_IDS.title}>
              Título <RequiredMark />
            </label>
            <input
              id={FIELD_IDS.title}
              name="title"
              type="text"
              maxLength={120}
              placeholder="Ex.: Rever apresentação da reunião geral"
              value={formData.title}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.title)}
              required
            />
            <FieldError message={fieldErrors.title} />
          </div>

          <div
            className={`task-form__field ${
              fieldErrors.department ? 'task-form__field--error' : ''
            }`.trim()}
          >
            <label htmlFor={FIELD_IDS.department}>
              Departamento <RequiredMark />
            </label>
            <select
              id={FIELD_IDS.department}
              name="department"
              value={formData.department}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.department)}
              required
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            <FieldError message={fieldErrors.department} />
          </div>

          <div
            className={`task-form__field ${
              fieldErrors.assignee ? 'task-form__field--error' : ''
            }`.trim()}
          >
            <label htmlFor={FIELD_IDS.assignee}>
              Responsável <RequiredMark />
            </label>
            <AssigneeInput
              id={FIELD_IDS.assignee}
              value={formData.assignee}
              assignees={assignees}
              invalid={Boolean(fieldErrors.assignee)}
              onChange={(value) => updateField('assignee', value)}
            />
            <FieldError message={fieldErrors.assignee} />
          </div>

          <div
            className={`task-form__field ${
              fieldErrors.deadline ? 'task-form__field--error' : ''
            }`.trim()}
          >
            <label htmlFor={FIELD_IDS.deadline}>
              Prazo <RequiredMark />
            </label>
            <DatePicker
              id={FIELD_IDS.deadline}
              value={formData.deadline}
              invalid={Boolean(fieldErrors.deadline)}
              onChange={(value) => updateField('deadline', value)}
            />
            <FieldError message={fieldErrors.deadline} />
          </div>

          <div className="task-form__field">
            <label htmlFor="task-status">Estado</label>
            <select
              id="task-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          className={`task-form__collapse ${
            formData.status === 'feito' ? 'is-open' : ''
          }`}
          aria-hidden={formData.status !== 'feito'}
        >
          <div className="task-form__collapse-inner">
            <div
              className={`task-form__field ${
                fieldErrors.completedAt ? 'task-form__field--error' : ''
              }`.trim()}
            >
              <label htmlFor={FIELD_IDS.completedAt}>
                Data de conclusão <RequiredMark />
              </label>
              <DatePicker
                id={FIELD_IDS.completedAt}
                value={formData.completedAt}
                invalid={Boolean(fieldErrors.completedAt)}
                onChange={(value) => updateField('completedAt', value)}
                disabled={formData.status !== 'feito'}
                tabIndex={formData.status === 'feito' ? 0 : -1}
                preset="past"
              />
              <FieldError message={fieldErrors.completedAt} />
            </div>
          </div>
        </div>

        <div className="modal-actions">
          {isEditing && onDelete && (
            <button
              type="button"
              className="btn btn--danger-outline modal-actions__start"
              onClick={() => onDelete(task)}
            >
              Apagar
            </button>
          )}
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button type="submit" className="btn btn--primary">
            {isEditing ? 'Guardar alterações' : 'Criar tarefa'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default TaskForm;
