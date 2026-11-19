export default function ChoiceCard({ image, title, caption, selected, onClick }) {
  return <button className={`choice-card ${selected ? 'selected' : ''}`} onClick={onClick}>
    <span className="choice-photo" style={{ backgroundImage: `url(${image})` }} />
    <span className="choice-copy"><strong>{title}</strong><small>{caption}</small></span>
  </button>;
}
