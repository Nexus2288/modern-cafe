export default function VegBadge({ label }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
      <span className="veg-icon" aria-label="Pure vegetarian" />
      {label ? <span>{label}</span> : null}
    </span>
  );
}
