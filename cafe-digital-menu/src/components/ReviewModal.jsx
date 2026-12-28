import { useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function ReviewModal({ open, onClose }) {
  const { addReview, addToast } = useStore();
  const [name, setName] = useState('');
  const [dish, setDish] = useState('');
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !quote.trim()) {
      addToast('Please fill your name and review experience', 'error');
      return;
    }
    addReview({ name, dish, rating, quote });
    setName('');
    setDish('');
    setRating(5);
    setQuote('');
    onClose();
  };

  return (
    <div className="backdrop" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-label="Rate Your Order"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 className="modal-title">Rate Your Order</h3>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <input
              className="field-input"
              placeholder="Your Name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="field-group">
            <input
              className="field-input"
              placeholder="Dish Ordered (e.g. Peppy Tandoori Paneer Pizza)"
              value={dish}
              onChange={(e) => setDish(e.target.value)}
            />
          </div>
          <div className="field-group">
            <select
              className="field-select"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              <option value={5}>5 Stars — Loved it!</option>
              <option value={4}>4 Stars — Really Good</option>
              <option value={3}>3 Stars — Good</option>
              <option value={2}>2 Stars — Needs Improvement</option>
              <option value={1}>1 Star — Disappointed</option>
            </select>
          </div>
          <div className="field-group" style={{ marginBottom: 18 }}>
            <textarea
              className="field-textarea"
              placeholder="Share your taste experience... *"
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-block-primary">
            Publish Review
          </button>
        </form>
      </div>
    </div>
  );
}
