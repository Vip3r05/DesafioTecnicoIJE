function Header({ onResetTasks }) {
  return (
    <header className="page-header">
      <div className="page-header__main">
        <div className="page-header__brand" aria-hidden="true">
          IJE
        </div>
        <div className="page-header__content">
          <h1>Gestão de Tarefas</h1>
          <p>
            Acompanhamento das tarefas dos membros por departamento e estado.
          </p>
        </div>
      </div>

      {onResetTasks && (
        <button
          type="button"
          className="btn btn--outline page-header__reset-btn"
          onClick={onResetTasks}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            shapeRendering="geometricPrecision"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          <span>Repor Página</span>
        </button>
      )}
    </header>
  );
}

export default Header;
