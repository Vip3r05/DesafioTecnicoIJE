import { useEffect, useMemo, useState } from 'react';
import { DEPARTMENTS } from '../data/constants.js';
import { loadTasks, saveTasks } from '../services/taskStorage.js';
import { getTodayIsoDate } from '../utils/taskUtils.js';

function toggleListItem(list, value) {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

const DEFAULT_MAX_TASKS = '10';

/**
 * Hook principal para gerir tarefas, filtros múltiplos, paginação e persistência no localStorage.
 */
export function useTasks() {
  const [tasks, setTasks] = useState(() => loadTasks());
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [maxTasks, setMaxTasksState] = useState(DEFAULT_MAX_TASKS);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const departments = useMemo(() => {
    const fromTasks = tasks.map((task) => task.department).filter(Boolean);
    return Array.from(new Set([...DEPARTMENTS, ...fromTasks]));
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesDept =
        selectedDepartments.length === 0 ||
        selectedDepartments.includes(task.department);
      const matchesStatus =
        selectedStatuses.length === 0 ||
        selectedStatuses.includes(task.status);
      return matchesDept && matchesStatus;
    });
  }, [tasks, selectedDepartments, selectedStatuses]);

  const totalPages = useMemo(() => {
    if (maxTasks === 'all') {
      return 1;
    }
    const limit = Number(maxTasks);
    if (!Number.isFinite(limit) || limit <= 0) {
      return 1;
    }
    return Math.max(1, Math.ceil(filteredTasks.length / limit));
  }, [filteredTasks.length, maxTasks]);

  const safePage = Math.min(currentPage, totalPages);

  const paginatedTasks = useMemo(() => {
    if (maxTasks === 'all') {
      return filteredTasks;
    }
    const limit = Number(maxTasks);
    if (!Number.isFinite(limit) || limit <= 0) {
      return filteredTasks;
    }
    const start = (safePage - 1) * limit;
    return filteredTasks.slice(start, start + limit);
  }, [filteredTasks, maxTasks, safePage]);

  function toggleDepartment(department) {
    setSelectedDepartments((prev) => toggleListItem(prev, department));
    setCurrentPage(1);
  }

  function toggleStatus(status) {
    setSelectedStatuses((prev) => toggleListItem(prev, status));
    setCurrentPage(1);
  }

  function setMaxTasks(value) {
    setMaxTasksState(value);
    setCurrentPage(1);
  }

  function addTask(newTaskData) {
    const completedAt =
      newTaskData.status === 'feito'
        ? newTaskData.completedAt || getTodayIsoDate()
        : null;

    const newTask = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      ...newTaskData,
      completedAt,
    };
    setTasks((prev) => [newTask, ...prev]);
    setCurrentPage(1);
  }

  function updateTask(taskId, updatedData) {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) {
          return task;
        }

        const nextStatus = updatedData.status ?? task.status;
        let nextCompletedAt = null;
        if (nextStatus === 'feito') {
          nextCompletedAt =
            updatedData.completedAt ??
            (task.status === 'feito' && task.completedAt
              ? task.completedAt
              : getTodayIsoDate());
        }

        return {
          ...task,
          ...updatedData,
          completedAt: nextCompletedAt,
        };
      })
    );
  }

  function updateTaskStatus(taskId, newStatus) {
    updateTask(taskId, { status: newStatus });
  }

  function clearFilters() {
    setSelectedDepartments([]);
    setSelectedStatuses([]);
    setMaxTasksState(DEFAULT_MAX_TASKS);
    setCurrentPage(1);
  }

  return {
    tasks: paginatedTasks,
    filteredCount: filteredTasks.length,
    totalCount: tasks.length,
    currentPage: safePage,
    totalPages,
    departments,
    selectedDepartments,
    selectedStatuses,
    maxTasks,
    toggleDepartment,
    toggleStatus,
    setMaxTasks,
    setCurrentPage,
    clearFilters,
    addTask,
    updateTask,
    updateTaskStatus,
  };
}
