export default function PageHeading({ title, description, eyebrow }) {
  return (
    <header className="bridge-page-heading">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </header>
  );
}
