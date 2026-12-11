import { useState } from "react";
import styles from "./ReviewForm.module.css";

const EMPTY = { title: "", text: "", recommended: false };

// Folosit și la adăugare, și la editare (în cardul recenziei).
export default function ReviewForm({ initial = EMPTY, onSubmit, submitLabel = "Add review", resetAfterSave = true, showStatus = false }) {
  const [title, setTitle] = useState(initial.title);
  const [text, setText] = useState(initial.text);
  const [recommended, setRecommended] = useState(initial.recommended);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  function valideaza() {
    if (!title.trim()) return "Title is required";
    return "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const msg = valideaza();
    setError(msg);
    if (msg) return;

    setSending(true);
    try {
      await onSubmit({ title: title.trim(), text: text.trim(), recommended });
      if (resetAfterSave) {
        setTitle(EMPTY.title);
        setText(EMPTY.text);
        setRecommended(EMPTY.recommended);
      }
    } catch (err) {
      setError(`Could not save review: ${err.message}`);
    } finally {
      setSending(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} data-testid="form">
      <input
        className={styles.input}
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        data-testid="form-title"
      />
      <textarea
        className={styles.input}
        placeholder="Your review"
        value={text}
        onChange={(e) => setText(e.target.value)}
        data-testid="form-text"
      />
      {showStatus && (
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={recommended}
            onChange={(e) => setRecommended(e.target.checked)}
            data-testid="form-recommended"
          />
          Recommended
        </label>
      )}
      {error && <p className={styles.error} data-testid="form-error">{error}</p>}
      <button className={styles.button} type="submit" disabled={sending} data-testid="form-submit">
        {sending ? "Sending..." : submitLabel}
      </button>
    </form>
  );
}
