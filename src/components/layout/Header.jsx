import { ResetIcon } from './Icons.jsx';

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
          <ResetIcon />
          <span>Repor Página</span>
        </button>
      )}
    </header>
  );
}

export default Header;
