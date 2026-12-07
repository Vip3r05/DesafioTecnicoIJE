import { TASK_STATUSES } from '../data/constants.js';
import initialTasks from '../data/tasks.json';
import { toIsoDateTime } from '../utils/taskUtils.js';

const STORAGE_KEY = 'ije_tasks';

const INITIAL_CREATED_AT_BY_ID = new Map(
  initialTasks.map((task) => [task.id, task.createdAt])
);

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
    (item.createdAt === undefined || typeof item.createdAt === 'string') &&
    (item.completedAt === null ||
      item.completedAt === undefined ||
      typeof item.completedAt === 'string')
  );
}

function normalizeCreatedAt(tasks) {
  const nowMs = Date.now();
  let migrated = false;

  const normalized = tasks.map((task, index) => {
    if (task.createdAt && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(task.createdAt)) {
      return task;
    }

    migrated = true;
    if (task.createdAt) {
      const parsed = new Date(task.createdAt);
      if (!Number.isNaN(parsed.getTime())) {
        return {
          ...task,
          createdAt: toIsoDateTime(parsed),
        };
      }
    }

    const fallbackCreatedAt =
      INITIAL_CREATED_AT_BY_ID.get(task.id) ??
      toIsoDateTime(new Date(nowMs - index * 1000));
    return {
      ...task,
      createdAt: fallbackCreatedAt,
    };
  });

  return { normalized, migrated };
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
          const { normalized, migrated } = normalizeCreatedAt(validTasks);
          if (validTasks.length !== parsed.length || migrated) {
            saveTasks(normalized);
          }
          return normalized;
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
