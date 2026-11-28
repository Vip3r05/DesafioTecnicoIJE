import { useState } from 'react';
import { DEPARTMENTS, TASK_STATUSES } from '../../data/constants.js';
import { getTodayIsoDate } from '../../utils/taskUtils.js';
import Modal from '../layout/Modal.jsx';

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
  isClosing = false,
  onSubmit,
  onCancel,
}) {
  const isEditing = Boolean(task);
  const [formData, setFormData] = useState(() =>
    buildInitialForm(task, departments)
  );
  const [error, setError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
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
    if (error) setError('');
  }

  function handleSubmit(event) {
    event.preventDefault();

    const title = formData.title.trim();
    const assignee = formData.assignee.trim();
    const missingCompletionDate =
      formData.status === 'feito' && !formData.completedAt;

    if (
      !title ||
      !assignee ||
      !formData.department ||
      !formData.deadline ||
      missingCompletionDate
    ) {
      setError('Preenche todos os campos obrigatórios.');
      return;
    }

    onSubmit({
      title,
      department: formData.department,
      assignee,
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
          <div className="task-form__field task-form__field--full">
            <label htmlFor="task-title">Título *</label>
            <input
              id="task-title"
              name="title"
              type="text"
              placeholder="Ex.: Rever apresentação da reunião geral"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="task-form__field">
            <label htmlFor="task-department">Departamento *</label>
            <select
              id="task-department"
              name="department"
              value={formData.department}
              onChange={handleChange}
              required
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="task-form__field">
            <label htmlFor="task-assignee">Responsável *</label>
            <input
              id="task-assignee"
              name="assignee"
              type="text"
              placeholder="Ex.: Ana Silva"
              value={formData.assignee}
              onChange={handleChange}
              required
            />
          </div>

          <div className="task-form__field">
            <label htmlFor="task-deadline">Prazo *</label>
            <input
              id="task-deadline"
              name="deadline"
              type="date"
              value={formData.deadline}
              onChange={handleChange}
              required
            />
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
            <div className="task-form__field">
              <label htmlFor="task-completed-at">Data de conclusão *</label>
              <input
                id="task-completed-at"
                name="completedAt"
                type="date"
                value={formData.completedAt}
                onChange={handleChange}
                disabled={formData.status !== 'feito'}
                required={formData.status === 'feito'}
                tabIndex={formData.status === 'feito' ? 0 : -1}
              />
            </div>
          </div>
        </div>

        {error && <p className="task-form__error">{error}</p>}

        <div className="task-form__actions">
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
