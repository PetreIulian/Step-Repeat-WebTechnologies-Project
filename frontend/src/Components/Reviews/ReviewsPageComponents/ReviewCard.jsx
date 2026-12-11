import ReviewForm from "./ReviewForm.jsx";
import styles from "./ReviewCard.module.css";

export default function ReviewCard({ review, editing, onEdit, onCancel, onSave, onToggle, onDelete }) {
  if (editing) {
    return (
      <li className={styles.card} data-testid="item" data-id={review.id}>
        <ReviewForm
          initial={review}
          onSubmit={(changes) => onSave(review.id, changes)}
          submitLabel="Save"
          resetAfterSave={false}
          showStatus
        />
        <div className={styles.actions}>
          <button onClick={onCancel}>Cancel</button>
          <button
            onClick={() => window.confirm(`Delete "${review.title}"?`) && onDelete(review.id)}
            data-testid="detail-delete"
          >
            Delete
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className={`${styles.card} ${review.recommended ? styles.recommended : ""}`} data-testid="item" data-id={review.id}>
      <h4 data-testid="item-title">{review.title}</h4>
      {review.category && <span className={styles.category}>{review.category}</span>}
      {review.text && <p>{review.text}</p>}
      <div className={styles.actions}>
        <button onClick={() => onToggle(review)} data-testid="item-toggle">
          {review.recommended ? "Recommended ✓" : "Recommend"}
        </button>
        <button onClick={() => onEdit(review.id)} data-testid="detail-edit">
          Edit
        </button>
        <button onClick={() => onDelete(review.id)} data-testid="item-delete">
          Delete
        </button>
      </div>
    </li>
  );
}
