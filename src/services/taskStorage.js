import { TASK_STATUSES } from '../data/constants.js';
import initialTasks from '../data/tasks.json';

const STORAGE_KEY = 'ije_tasks';

function isValidTask(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    item.id.trim().length > 0 &&
    typeof item.title === 'string' &&
    typeof item.department === 'string' &&
    typeof item.assignee === 'string' &&
    typeof item.deadline === 'string' &&
    TASK_STATUSES.includes(item.status) &&
    (item.completedAt === null ||
      item.completedAt === undefined ||
      typeof item.completedAt === 'string')
  );
}

/**
 * Carrega as tarefas do localStorage (validando o formato) ou inicializa com os dados do JSON.
 */
export function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const validTasks = parsed.filter(isValidTask);
        if (parsed.length === 0 || validTasks.length > 0) {
          if (validTasks.length !== parsed.length) {
            saveTasks(validTasks);
          }
          return validTasks;
        }
      }
    }
  } catch (error) {
    console.warn('Erro ao ler tarefas do localStorage, a usar dados iniciais:', error);
  }

  return resetTasks();
}

/**
 * Guarda a lista atual de tarefas no localStorage.
 */
export function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn('Erro ao guardar tarefas no localStorage:', error);
  }
}

/**
 * Repõe as tarefas originais definidas no ficheiro JSON inicial.
 */
export function resetTasks() {
  const seeded = initialTasks.map((task) => ({ ...task }));
  saveTasks(seeded);
  return seeded;
}
