import { Link } from 'react-router-dom';
import { useApp } from '../../state/AppContext';
import Icon from './Icons';

export default function MovieCard({ movie, rank }) {
  const { savedIds, toggleSaved, preferences } = useApp();
  const matchingMood = movie.mood.find((mood) => (preferences.moods || []).includes(mood));
  const saved = savedIds.includes(movie.id);
  return <article className="movie-card">
    <Link to={`/movies/${movie.id}`} className="movie-poster-link" aria-label={`${movie.title} 상세 보기`}>
      <div className="movie-poster" style={{ '--poster-color': movie.accent, backgroundImage: movie.poster || movie.backdrop ? `linear-gradient(180deg, transparent 50%, #1119), url(${movie.poster || movie.backdrop})` : undefined }}>
        {!movie.poster && !movie.backdrop && <span className="poster-title">{movie.title}</span>}
        {rank && <span className="rank-badge">0{rank}</span>}
        <span className="poster-play"><Icon name="play" size={18} fill="currentColor" /></span>
      </div>
    </Link>
    <div className="movie-card-content">
      <div className="movie-title-row"><Link to={`/movies/${movie.id}`} className="movie-title">{movie.title}</Link><span className="rating"><Icon name="star" size={14} fill="currentColor" /> {movie.rating}</span></div>
      <p className="movie-meta">{movie.year} <span>·</span> {movie.genres.join(' · ')} <span>·</span> {movie.runtime}분</p>
      <p className="movie-reason"><strong>추천 이유</strong>{matchingMood ? `${matchingMood}를 선택한 오늘, ${movie.genres[0]} 이야기가 잘 어울려요.` : movie.synopsis}</p>
      <div className="card-bottom"><div className="platform-list">{movie.platforms.map((platform) => <span key={platform} className="platform-tag">{platform}</span>)}</div><button className={`icon-button save-button ${saved ? 'is-saved' : ''}`} aria-label={saved ? '저장 해제' : '영화 저장'} onClick={() => toggleSaved(movie.id)}><Icon name="heart" size={19} fill={saved ? 'currentColor' : 'none'} /></button></div>
    </div>
  </article>;
}
