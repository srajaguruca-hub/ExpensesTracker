import { useEffect, useRef } from 'react';
import { formatDisplayDate, formatINR } from '../utils/expenses';

export default function ConfirmDeleteModal({ expense, onConfirm, onCancel }) {
  const cancelButtonRef = useRef(null);

  useEffect(() => {
    if (!expense) return undefined;

    cancelButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onCancel();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expense, onCancel]);

  if (!expense) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        aria-describedby="delete-modal-desc"
      >
        <h2 id="delete-modal-title" className="modal-title">
          Delete Expense?
        </h2>
        <p id="delete-modal-desc" className="modal-description">
          Are you sure you want to delete this{' '}
          <strong>{expense.category}</strong> expense of{' '}
          <strong>{formatINR(expense.amount)}</strong> recorded on{' '}
          <strong>{formatDisplayDate(expense.date)}</strong>?
        </p>

        <div className="modal-actions">
          <button
            ref={cancelButtonRef}
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onConfirm(expense.id)}
          >
            Confirm Delete
          </button>
        </div>
      </div>
    </div>
  );
}
