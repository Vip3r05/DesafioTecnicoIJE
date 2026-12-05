import { useEffect, useMemo, useState } from 'react';
import { DEFAULT_MAX_TASKS, DEPARTMENTS } from '../data/constants.js';
import {
  loadTasks,
  resetTasks as resetStoredTasks,
  saveTasks,
} from '../services/taskStorage.js';
import { getTodayIsoDate } from '../utils/taskUtils.js';

function toggleListItem(list, value) {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function getPageLimit(maxTasks) {
  const limit = Number.parseInt(maxTasks, 10);
  return Number.isFinite(limit) && limit > 0
    ? limit
    : Number(DEFAULT_MAX_TASKS);
}

/**
 * Hook principal para gerir tarefas, filtros múltiplos, paginação e persistência no localStorage.
 */
export function useTasks() {
  const [tasks, setTasks] = useState(() => loadTasks());
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [selectedAssignees, setSelectedAssignees] = useState([]);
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

  const assignees = useMemo(() => {
    const fromTasks = tasks
      .map((task) => task.assignee?.trim())
      .filter(Boolean);
    return Array.from(new Set(fromTasks)).sort((a, b) =>
      a.localeCompare(b, 'pt')
    );
  }, [tasks]);

  const activeSelectedDepartments = useMemo(
    () => selectedDepartments.filter((dept) => departments.includes(dept)),
    [selectedDepartments, departments]
  );

  const activeSelectedAssignees = useMemo(
    () => selectedAssignees.filter((name) => assignees.includes(name)),
    [selectedAssignees, assignees]
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesDept =
        activeSelectedDepartments.length === 0 ||
        activeSelectedDepartments.includes(task.department);
      const matchesAssignee =
        activeSelectedAssignees.length === 0 ||
        activeSelectedAssignees.includes(task.assignee?.trim());
      const matchesStatus =
        selectedStatuses.length === 0 ||
        selectedStatuses.includes(task.status);
      return matchesDept && matchesAssignee && matchesStatus;
    });
  }, [tasks, activeSelectedDepartments, activeSelectedAssignees, selectedStatuses]);

  const pageLimit = getPageLimit(maxTasks);
  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / pageLimit));

  const safePage = Math.min(currentPage, totalPages);

  const paginatedTasks = useMemo(() => {
    const start = (safePage - 1) * pageLimit;
    return filteredTasks.slice(start, start + pageLimit);
  }, [filteredTasks, pageLimit, safePage]);

  function toggleDepartment(department) {
    setSelectedDepartments((prev) => toggleListItem(prev, department));
    setCurrentPage(1);
  }

  function toggleAssignee(assignee) {
    setSelectedAssignees((prev) => toggleListItem(prev, assignee));
    setCurrentPage(1);
  }

  function toggleStatus(status) {
    setSelectedStatuses((prev) => toggleListItem(prev, status));
    setCurrentPage(1);
  }

  function setMaxTasks(value) {
    const parsed = Number.parseInt(value, 10);
    if (!Number.isFinite(parsed) || parsed < 1) {
      return;
    }
    setMaxTasksState(String(parsed));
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

  function deleteTask(taskId) {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  }

  function clearFilters() {
    setSelectedDepartments([]);
    setSelectedAssignees([]);
    setSelectedStatuses([]);
    setMaxTasksState(DEFAULT_MAX_TASKS);
    setCurrentPage(1);
  }

  function resetTasks() {
    setTasks(resetStoredTasks());
    clearFilters();
  }

  return {
    tasks: paginatedTasks,
    filteredCount: filteredTasks.length,
    totalCount: tasks.length,
    currentPage: safePage,
    totalPages,
    departments,
    assignees,
    selectedDepartments: activeSelectedDepartments,
    selectedAssignees: activeSelectedAssignees,
    selectedStatuses,
    maxTasks,
    toggleDepartment,
    toggleAssignee,
    toggleStatus,
    setMaxTasks,
    setCurrentPage,
    clearFilters,
    addTask,
    updateTask,
    deleteTask,
    resetTasks,
  };
}
