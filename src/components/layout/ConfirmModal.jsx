import Modal from './Modal.jsx';

function ConfirmModal({
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'danger',
  isClosing = false,
  onConfirm,
  onCancel,
}) {
  const confirmBtnVariant = variant === 'danger' ? 'btn--danger' : 'btn--primary';

  return (
    <Modal
      title={title}
      variant={variant}
      isClosing={isClosing}
      onClose={onCancel}
    >
      <p className="confirm-dialog__message">{message}</p>
      <div className="modal-actions">
        <button
          type="button"
          className="btn btn--secondary"
          onClick={onCancel}
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          className={`btn ${confirmBtnVariant}`}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export default ConfirmModal;
