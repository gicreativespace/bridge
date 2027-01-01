export default function ActionCard({
  title,
  description,
  icon = "•",
  onClick,
  disabled = false,
  ariaLabel
}) {
  return (
    <button
      className="bridge-action-card"
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel || title}
    >
      <span className="bridge-action-card__icon" aria-hidden="true">{icon}</span>
      <span className="bridge-action-card__copy">
        <span className="bridge-action-card__title">{title}</span>
        {description && <span className="bridge-action-card__description">{description}</span>}
      </span>
      <span className="bridge-action-card__arrow" aria-hidden="true">›</span>
    </button>
  );
}
