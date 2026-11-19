export default function PageHeading({ eyebrow, title, accent, description, align = 'left' }) {
  return <div className={`page-heading align-${align}`}>
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <h1>{title}{accent && <> <span>{accent}</span></>}</h1>
    {description && <p className="page-description">{description}</p>}
  </div>;
}
