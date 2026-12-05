import { useEffect, useEffectEvent, useRef } from 'react';
import {
  getFocusableElements,
  handleFocusTrapTab,
} from '../../utils/focusUtils.js';

function Modal({
  title,
  variant = 'default',
  isClosing = false,
  onClose,
  children,
}) {
  const dialogRef = useRef(null);

  const handleEscape = useEffectEvent(() => {
    onClose?.();
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    if (dialog) {
      const initialInput = getFocusableElements(dialog).find((el) =>
        ['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)
      );
      (initialInput ?? dialog).focus();
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        handleEscape();
        return;
      }
      handleFocusTrapTab(event, dialog);
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocused instanceof HTMLElement && previousFocused.isConnected) {
        previousFocused.focus();
      }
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
        ref={dialogRef}
        className={`modal-dialog ${variant !== 'default' ? `modal-dialog--${variant}` : ''} ${isClosing ? 'is-closing' : ''}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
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
