import ReviewCard from "./ReviewCard.jsx";
import styles from "./ReviewList.module.css";

export default function ReviewList({ reviews, editingId, ...handlers }) {
  if (reviews.length === 0) {
    return <p data-testid="empty">No reviews yet.</p>;
  }

  return (
    <ul className={styles.list} data-testid="list">
      {reviews.map((review) => (
        <ReviewCard key={review.id} review={review} editing={review.id === editingId} {...handlers} />
      ))}
    </ul>
  );
}
