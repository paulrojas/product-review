import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useProducts } from './ProductsContext';
import type { Product } from './ProductsContext';

const ratingOptions = [1, 2, 3, 4, 5];

const ProductCard = ({ product }: { product: Product }) => {
  const { submitReview } = useProducts();
  const [reviewer, setReviewer] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'error' | 'success'>('idle');
  const [errors, setErrors] = useState<string[] | undefined>();

  const avgRating = useMemo(() => {
    if (!product.reviews.length) return 0;
    const total = product.reviews.reduce((sum, review) => sum + review.rating, 0);
    return (total / product.reviews.length).toFixed(1);
  }, [product.reviews]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const localErrors: string[] = [];
    if (!reviewer.trim()) localErrors.push('Reviewer is required.');
    if (!comment.trim()) localErrors.push('Comment is required.');
    if (rating < 1 || rating > 5) localErrors.push('Rating must be between 1 and 5.');
    if (localErrors.length) {
      setErrors(localErrors);
      setStatus('error');
      return;
    }

    setStatus('saving');
    setErrors(undefined);

    const result = await submitReview(product.id, {
      reviewer: reviewer.trim(),
      rating: Number(rating),
      comment: comment.trim(),
    });

    if (!result.ok) {
      setStatus('error');
      setErrors(result.errors ?? ['Unable to save review']);
      return;
    }

    setStatus('success');
    setReviewer('');
    setRating(5);
    setComment('');
    setTimeout(() => setStatus('idle'), 1500);
  };

  return (
    <article className="card">
      <div className="card-header">
        <div>
          <p className="eyebrow">Product</p>
          <h2>{product.name}</h2>
        </div>
        <div className="rating-chip">
          <span>{avgRating}</span>
          <small>avg · {product.reviews.length} reviews</small>
        </div>
      </div>

      <div className="reviews">
        <p className="eyebrow">Reviews</p>
        {product.reviews.length === 0 ? (
          <p className="muted">No reviews yet. Be the first to share your thoughts.</p>
        ) : (
          <ul className="review-list">
            {product.reviews.map((review, index) => (
              <li key={`${review.reviewer}-${index}`}>
                <div className="review-rating">
                  <span>{'★'.repeat(review.rating)}</span>
                  <small>{review.rating}/5</small>
                </div>
                <div>
                  <p className="reviewer">{review.reviewer}</p>
                  <p className="comment">{review.comment}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form className="review-form" onSubmit={handleSubmit}>
        <p className="eyebrow">Add your review</p>
        <div className="form-grid">
          <label>
            <span>Reviewer</span>
            <input
              name="reviewer"
              value={reviewer}
              onChange={(e) => setReviewer(e.target.value)}
              placeholder="Alex Doe"
              required
            />
          </label>
          <label>
            <span>Rating</span>
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
              {ratingOptions.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          <span>Comment</span>
          <textarea
            name="comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell others what stood out for you…"
            required
          />
        </label>

        {errors && (
          <div className="error-box">
            {errors.map((err, idx) => (
              <p key={idx}>{err}</p>
            ))}
          </div>
        )}

        {status === 'saving' && <p className="status inline">Submitting review…</p>}
        {status === 'success' && <p className="status inline">Review added!</p>}

        <button type="submit" disabled={status === 'saving'}>
          {status === 'saving' ? 'Submitting…' : status === 'success' ? 'Added!' : 'Submit review'}
        </button>
      </form>
    </article>
  );
};

export default ProductCard;
