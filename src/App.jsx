import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/layout/Header.jsx';
import TaskFilters from './components/tasks/TaskFilters.jsx';
import TaskForm from './components/tasks/TaskForm.jsx';
import TaskList from './components/tasks/TaskList.jsx';
import { useTasks } from './hooks/useTasks.js';

const MODAL_CLOSE_DURATION_MS = 400;

function App() {
  const {
    tasks,
    filteredCount,
    totalCount,
    currentPage,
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
  } = useTasks();

  const [formModal, setFormModal] = useState(null);
  const [isClosingModal, setIsClosingModal] = useState(false);
  const closeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  function openFormModal(modalState) {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsClosingModal(false);
    setFormModal(modalState);
  }

  const closeFormModal = useCallback(() => {
    if (!formModal || isClosingModal) {
      return;
    }

    setIsClosingModal(true);
    closeTimerRef.current = setTimeout(() => {
      setFormModal(null);
      setIsClosingModal(false);
      closeTimerRef.current = null;
    }, MODAL_CLOSE_DURATION_MS);
  }, [formModal, isClosingModal]);

  function handleFormSubmit(formData) {
    if (isClosingModal) {
      return;
    }

    if (formModal?.mode === 'edit' && formModal.task) {
      updateTask(formModal.task.id, formData);
    } else {
      addTask(formData);
    }
    closeFormModal();
  }

  return (
    <main className="app-container">
      <Header />

      {formModal && (
        <TaskForm
          key={formModal.mode === 'edit' ? formModal.task.id : 'new'}
          task={formModal.mode === 'edit' ? formModal.task : null}
          departments={departments}
          isClosing={isClosingModal}
          onSubmit={handleFormSubmit}
          onCancel={closeFormModal}
        />
      )}

      <div className="workspace-layout">
        <TaskFilters
          departments={departments}
          selectedDepartments={selectedDepartments}
          selectedStatuses={selectedStatuses}
          maxTasks={maxTasks}
          onToggleDepartment={toggleDepartment}
          onToggleStatus={toggleStatus}
          onMaxTasksChange={setMaxTasks}
          onClearFilters={clearFilters}
        />

        <TaskList
          tasks={tasks}
          filteredCount={filteredCount}
          totalCount={totalCount}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          onEditTask={(task) => openFormModal({ mode: 'edit', task })}
          onCreateTask={() => openFormModal({ mode: 'create' })}
        />
      </div>

      <button
        type="button"
        className="btn btn--primary fab-new-task"
        onClick={() => openFormModal({ mode: 'create' })}
      >
        + Nova Tarefa
      </button>
    </main>
  );
}

export default App;
