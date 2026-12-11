import { useEffect, useState } from "react";
import { fetchReviews, addReview, updateReview, deleteReview } from "../../Api/api.js";
import ReviewForm from "./ReviewsPageComponents/ReviewForm.jsx";
import ReviewList from "./ReviewsPageComponents/ReviewList.jsx";
import styles from "./Reviews.module.css";

export default function Reviews({ productId }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchReviews(productId)
      .then(setReviews)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [productId]);

  async function handleAdd(review) {
    const saved = await addReview({ ...review, productId });
    setReviews((prev) => [...prev, saved]);
  }

  async function handleToggle(review) {
    const saved = await updateReview(review.id, { recommended: !review.recommended });
    setReviews((prev) => prev.map((r) => (r.id === saved.id ? saved : r)));
  }

  // „Modifică” din CRUD
  async function handleSave(id, changes) {
    const saved = await updateReview(id, changes);
    setReviews((prev) => prev.map((r) => (r.id === saved.id ? saved : r)));
    setEditingId(null);
  }

  async function handleDelete(id) {
    await deleteReview(id);
    setReviews((prev) => prev.filter((r) => r.id !== id));
    setEditingId(null);
  }

  return (
    <section className={styles.page}>
      <h2>Reviews</h2>
      {/* cât se editează o recenzie, formularul de adăugare dispare, ca să existe un singur formular */}
      {editingId === null && <ReviewForm onSubmit={handleAdd} />}
      {loading && <p data-testid="loading">Loading reviews...</p>}
      {error && <p data-testid="error">Error loading reviews: {error}</p>}
      {!loading && !error && (
        <ReviewList
          reviews={reviews}
          editingId={editingId}
          onEdit={setEditingId}
          onCancel={() => setEditingId(null)}
          onSave={handleSave}
          onToggle={handleToggle}
          onDelete={handleDelete}
        />
      )}
    </section>
  );
}
