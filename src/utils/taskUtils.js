/**
 * Formata um objeto Date para YYYY-MM-DD usando o fuso horário local.
 */
export function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Devolve a data atual no formato YYYY-MM-DD usando o fuso horário local.
 */
export function getTodayIsoDate() {
  return toIsoDate(new Date());
}

/**
 * Indica se uma tarefa ainda por concluir já passou do prazo.
 */
export function isTaskOverdue(task) {
  if (!task?.deadline || task.status === 'feito') {
    return false;
  }
  return task.deadline < getTodayIsoDate();
}

/**
 * Indica se uma tarefa já concluída foi finalizada depois do prazo.
 */
export function wasTaskCompletedLate(task) {
  if (task?.status !== 'feito' || !task.deadline || !task.completedAt) {
    return false;
  }
  return task.completedAt > task.deadline;
}

/**
 * Devolve 'overdue', 'completed-late' ou null consoante o estado de atraso.
 */
export function getTaskDelayStatus(task) {
  if (isTaskOverdue(task)) {
    return 'overdue';
  }
  if (wasTaskCompletedLate(task)) {
    return 'completed-late';
  }
  return null;
}

/**
 * Formata uma data YYYY-MM-DD para DD/MM/YYYY.
 */
export function formatDeadline(deadline) {
  if (!deadline || !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    return deadline || '';
  }
  const [year, month, day] = deadline.split('-');
  return `${day}/${month}/${year}`;
}
