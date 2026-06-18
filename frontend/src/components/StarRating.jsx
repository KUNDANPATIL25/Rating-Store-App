export default function StarRating({ value, onChange, readOnly = false }) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="star-row">
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          className={`star-btn ${star <= value ? 'filled' : ''}`}
          disabled={readOnly}
          onClick={() => onChange && onChange(star)}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
          style={readOnly ? { cursor: 'default' } : undefined}
        >
          ★
        </button>
      ))}
    </div>
  );
}
