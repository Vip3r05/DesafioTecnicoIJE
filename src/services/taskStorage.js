import initialTasks from '../data/tasks.json';

const STORAGE_KEY = 'ije_tasks';

/**
 * Carrega as tarefas do localStorage ou inicializa com os dados do JSON.
 */
export function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (error) {
    console.warn('Erro ao ler tarefas do localStorage, a usar dados iniciais:', error);
  }

  const seeded = [...initialTasks];
  saveTasks(seeded);
  return seeded;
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
  const seeded = [...initialTasks];
  saveTasks(seeded);
  return seeded;
}
