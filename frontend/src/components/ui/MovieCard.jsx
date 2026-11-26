import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../state/AppContext';
import Icon from './Icons';

export default function MovieCard({ movie, rank }) {
  const { savedIds, toggleSaved } = useApp();
  const [imageFailed, setImageFailed] = useState(false);
  const saved = savedIds.some((id) => Number(id) === Number(movie.id));
  return <article className="movie-card">
    <Link to={`/movies/${movie.id}`} className="movie-poster-link" aria-label={`${movie.title} 상세 보기`}>
      <div className="movie-poster" style={{ backgroundImage: movie.poster && !imageFailed ? `linear-gradient(180deg, transparent 50%, #1119), url(${movie.poster})` : undefined }}>
        {(!movie.poster || imageFailed) && <span className="poster-title">{movie.title}</span>}
        {rank && <span className="rank-badge">0{rank}</span>}
        <span className="poster-play"><Icon name="play" size={18} fill="currentColor" /></span>
      </div>
    </Link>
    {movie.poster && <img src={movie.poster} alt="" className="image-preload" onError={() => setImageFailed(true)} />}
    <div className="movie-card-content">
      <div className="movie-title-row"><Link to={`/movies/${movie.id}`} className="movie-title">{movie.title}</Link><span className="rating">{movie.rating == null ? '평점 없음' : <><Icon name="star" size={14} fill="currentColor" /> {movie.rating.toFixed(1)}</>}</span></div>
      <p className="movie-meta">{movie.year || '개봉연도 정보 없음'} <span>·</span> {movie.genres.length ? movie.genres.join(' · ') : '장르 정보 없음'} <span>·</span> {movie.runtime ? `${movie.runtime}분` : '러닝타임 정보 없음'}</p>
      {movie.moodMatchTotal > 0 && <p className="mood-match"><strong>취향 일치 {movie.moodMatchCount}/{movie.moodMatchTotal}</strong><span>{movie.matchedMoods.join(' · ')}</span></p>}
      <p className="movie-reason"><strong>줄거리</strong>{movie.synopsis || '등록된 줄거리 정보가 없습니다.'}</p>
      <div className="card-bottom"><div className="platform-list">{movie.platforms.length ? movie.platforms.map((platform) => <span key={platform} className="platform-tag">{platform}</span>) : <span className="platform-tag">{movie.watchProviders?.providerInfoAvailable ? '현재 확인된 OTT 없음' : '한국 OTT 정보 확인 불가'}</span>}</div><button className={`icon-button save-button ${saved ? 'is-saved' : ''}`} aria-label={saved ? '저장 해제' : '영화 저장'} onClick={() => toggleSaved(movie.id)}><Icon name="heart" size={19} fill={saved ? 'currentColor' : 'none'} /></button></div>
    </div>
  </article>;
}
