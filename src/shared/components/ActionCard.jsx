export default function ActionCard({
  title,
  description,
  icon = "•",
  badge = null,
  onClick,
  disabled = false,
  ariaLabel
}) {
  const badgeCount = Number(badge?.count || 0);
  const badgeText = badgeCount > 99 ? "99+" : String(badgeCount);
  const badgeTone = badge?.tone === "urgent" ? "urgent" : badge?.tone === "success" ? "success" : "new";
  const accessibleLabel = ariaLabel || `${title}${badgeCount > 0 ? `, ${badgeCount} ${badge?.label || "updates"}` : ""}`;

  return (
    <button
      className="bridge-action-card"
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={accessibleLabel}
    >
      {badgeCount > 0 && (
        <span className={`bridge-action-card__badge bridge-action-card__badge--${badgeTone}`} aria-hidden="true">
          {badgeText}
        </span>
      )}
      <span className="bridge-action-card__icon" aria-hidden="true">{icon}</span>
      <span className="bridge-action-card__copy">
        <span className="bridge-action-card__title">{title}</span>
        {description && <span className="bridge-action-card__description">{description}</span>}
      </span>
    </button>
  );
}
