import { useEffect, useEffectEvent } from 'react';

function Modal({ title, isClosing = false, onClose, children }) {
  const handleEscape = useEffectEvent(() => {
    onClose?.();
  });

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        handleEscape();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      onClose?.();
    }
  }

  return (
    <div
      className={`modal-backdrop ${isClosing ? 'is-closing' : ''}`}
      onClick={handleBackdropClick}
    >
      <div
        className={`modal-dialog ${isClosing ? 'is-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="modal-dialog__header">
          <h2 id="modal-title">{title}</h2>
          <button
            type="button"
            className="modal-dialog__close"
            onClick={onClose}
            aria-label="Fechar modal"
          >
            &times;
          </button>
        </div>

        <div className="modal-dialog__body">{children}</div>
      </div>
    </div>
  );
}

export default Modal;
