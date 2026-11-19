export default function ProgressBar({ current, total }) {
  return <div className="progress-wrap" aria-label={`${total}개 중 ${current}번째`}><div className="progress-track"><span style={{ width: `${(current / total) * 100}%` }} /></div><span className="progress-count">{current}<i>/</i>{total}</span></div>;
}
