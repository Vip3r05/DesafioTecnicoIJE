import { useEffect, useRef, useState } from 'react';
import ConfirmModal from './components/layout/ConfirmModal.jsx';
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
    assignees,
    selectedDepartments,
    selectedAssignees,
    selectedStatuses,
    sortBy,
    sortDirection,
    maxTasks,
    toggleDepartment,
    toggleAssignee,
    toggleStatus,
    setSortBy,
    toggleSortDirection,
    setMaxTasks,
    setCurrentPage,
    clearFilters,
    addTask,
    updateTask,
    deleteTask,
    resetTasks,
  } = useTasks();

  const [activeModal, setActiveModal] = useState(null);
  const [isClosingModal, setIsClosingModal] = useState(false);
  const [filtersResetKey, setFiltersResetKey] = useState(0);
  const closeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  function openModal(modalState) {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsClosingModal(false);
    setActiveModal(modalState);
  }

  function closeModal() {
    if (!activeModal || isClosingModal) {
      return;
    }

    setIsClosingModal(true);
    closeTimerRef.current = setTimeout(() => {
      setActiveModal(null);
      setIsClosingModal(false);
      closeTimerRef.current = null;
    }, MODAL_CLOSE_DURATION_MS);
  }

  function handleFormSubmit(formData) {
    if (isClosingModal) {
      return;
    }

    if (activeModal?.mode === 'edit' && activeModal.task) {
      updateTask(activeModal.task.id, formData);
    } else {
      addTask(formData);
    }
    closeModal();
  }

  function handleConfirmReset() {
    if (isClosingModal) {
      return;
    }

    resetTasks();
    setFiltersResetKey((prev) => prev + 1);
    closeModal();
  }

  function handleConfirmDelete() {
    if (isClosingModal || !activeModal?.task) {
      return;
    }

    deleteTask(activeModal.task.id);
    closeModal();
  }

  const isFormModalOpen =
    activeModal?.mode === 'create' || activeModal?.mode === 'edit';

  return (
    <main className="app-container">
      <Header onResetTasks={() => openModal({ mode: 'reset' })} />

      {isFormModalOpen && (
        <TaskForm
          key={activeModal.mode === 'edit' ? activeModal.task.id : 'new'}
          task={activeModal.mode === 'edit' ? activeModal.task : null}
          departments={departments}
          assignees={assignees}
          isClosing={isClosingModal}
          onSubmit={handleFormSubmit}
          onDelete={(task) => openModal({ mode: 'delete', task })}
          onCancel={closeModal}
        />
      )}

      {activeModal?.mode === 'delete' && activeModal.task && (
        <ConfirmModal
          title="Apagar tarefa"
          message={`Tens a certeza que queres apagar a Tarefa "${activeModal.task.title}"?`}
          confirmLabel="Sim, apagar"
          isClosing={isClosingModal}
          onConfirm={handleConfirmDelete}
          onCancel={closeModal}
        />
      )}

      {activeModal?.mode === 'reset' && (
        <ConfirmModal
          title="Repor tarefas"
          message="Todas as tarefas criadas ou editadas vão ser substituídas pelos dados iniciais."
          confirmLabel="Sim, repor tarefas"
          isClosing={isClosingModal}
          onConfirm={handleConfirmReset}
          onCancel={closeModal}
        />
      )}

      <div className="workspace-layout">
        <TaskFilters
          key={filtersResetKey}
          departments={departments}
          assignees={assignees}
          selectedDepartments={selectedDepartments}
          selectedAssignees={selectedAssignees}
          selectedStatuses={selectedStatuses}
          maxTasks={maxTasks}
          onToggleDepartment={toggleDepartment}
          onToggleAssignee={toggleAssignee}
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
          sortBy={sortBy}
          sortDirection={sortDirection}
          onSortByChange={setSortBy}
          onToggleSortDirection={toggleSortDirection}
          onPageChange={setCurrentPage}
          onEditTask={(task) => openModal({ mode: 'edit', task })}
          onCreateTask={() => openModal({ mode: 'create' })}
        />
      </div>

      <button
        type="button"
        className="btn btn--primary fab-new-task"
        onClick={() => openModal({ mode: 'create' })}
      >
        + Nova Tarefa
      </button>
    </main>
  );
}

export default App;
