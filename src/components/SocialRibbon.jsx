import schoolConfig from "../school.config";

const marks = [
  { name: "WhatsApp", path: "M20.52 3.48A11.8 11.8 0 0 0 12.1 0C5.55 0 .22 5.33.22 11.88c0 2.1.55 4.15 1.6 5.96L.12 24l6.32-1.66a11.9 11.9 0 0 0 5.66 1.44h.01c6.55 0 11.88-5.33 11.88-11.88 0-3.17-1.23-6.15-3.47-8.42ZM12.1 21.76a9.9 9.9 0 0 1-5.05-1.38l-.36-.21-3.75.98 1-3.65-.24-.38a9.85 9.85 0 1 1 8.4 4.64Zm5.42-7.38c-.3-.15-1.78-.88-2.06-.98-.28-.1-.48-.15-.68.15-.2.3-.78.98-.96 1.18-.18.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.77-1.66-2.07-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.68-1.63-.93-2.23-.24-.58-.49-.5-.68-.51h-.58c-.2 0-.53.07-.8.38-.28.3-1.06 1.03-1.06 2.5s1.09 2.9 1.24 3.1c.15.2 2.14 3.27 5.19 4.58.73.31 1.3.5 1.74.64.73.23 1.4.2 1.92.12.59-.09 1.78-.73 2.03-1.43.25-.7.25-1.3.18-1.43-.08-.13-.28-.2-.58-.35Z" },
  { name: "YouTube", path: "M23.5 6.2a3 3 0 0 0-2.1-2.12C19.55 3.56 12 3.56 12 3.56s-7.55 0-9.4.52A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.12c1.85.52 9.4.52 9.4.52s7.55 0 9.4-.52a3 3 0 0 0 2.1-2.12A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" },
  { name: "Website", path: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.92 9h-3.05a15.7 15.7 0 0 0-1.22-5.05A8.03 8.03 0 0 1 18.92 11ZM12 4.04c.95 1.15 1.83 3.55 2.02 6.96H9.98C10.17 7.59 11.05 5.19 12 4.04ZM4.08 13h3.05c.16 1.83.58 3.57 1.22 5.05A8.03 8.03 0 0 1 4.08 13Zm3.05-2H4.08a8.03 8.03 0 0 1 4.27-5.05A15.7 15.7 0 0 0 7.13 11ZM12 19.96c-.95-1.15-1.83-3.55-2.02-6.96h4.04c-.19 3.41-1.07 5.81-2.02 6.96Zm2.65-1.91A15.7 15.7 0 0 0 15.87 13h3.05a8.03 8.03 0 0 1-4.27 5.05Z" },
  { name: "Instagram", path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.2a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6Zm0 2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Zm5.1-3.2a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z" },
  { name: "Facebook", path: "M13.5 22v-8.2h2.76l.41-3.2H13.5V8.56c0-.93.26-1.56 1.6-1.56h1.7V4.14c-.3-.04-1.34-.14-2.55-.14-2.53 0-4.26 1.54-4.26 4.38v2.22H7.13v3.2h2.86V22h3.51Z" }
];

export default function SocialRibbon({ isTeluguParent }) {
  return (
    <div className="social-ribbon-block">
      <div className="social-ribbon-heading">{isTeluguParent ? "మాతో అనుసంధానమవ్వండి" : "CONNECT WITH US"}</div>
      <nav className="social-ribbon" aria-label={isTeluguParent ? "సామాజిక మాధ్యమాలు" : "Social media"}>
      {schoolConfig.socialLinks.map((item) => {
        const mark = marks.find((entry) => entry.name.toLowerCase() === item.id);
        if (!mark) return null;
        const icon = <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={mark.path} /></svg>;
        return item.url ? (
          <a className={"social-ribbon-mark social-mark-" + item.id} key={item.id} href={item.url} target="_blank" rel="noreferrer" aria-label={item.label} title={item.label}>{icon}</a>
        ) : (
          <span className={"social-ribbon-mark social-mark-" + item.id} key={item.id} role="img" aria-label={item.label} title={item.label}>{icon}</span>
        );
      })}
      </nav>
    </div>
  );
}