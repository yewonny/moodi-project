import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icons';
import MovieCard from '../components/ui/MovieCard';
import { movieApi } from '../services/movieApi';
import { toMovie } from '../data/movieAdapter';
import { useApp } from '../state/AppContext';

export default function MovieDetailPage() {
  const { movieId } = useParams();
  const { savedIds, toggleSaved } = useApp();
  const [movie, setMovie] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [posterFailed, setPosterFailed] = useState(false);
  useEffect(() => { let active = true; setLoading(true); setError(''); Promise.all([movieApi.detail(movieId), movieApi.similar(movieId).catch(() => ({ results: [] }))]).then(([detail, related]) => { if (active) { setMovie(toMovie(detail)); setSimilar((related.results || []).map(toMovie)); } }).catch((reason) => active && setError(reason.message)).finally(() => active && setLoading(false)); return () => { active = false; }; }, [movieId]);
  if (loading) return <main className="page-container async-message">영화 상세 정보를 불러오고 있어요…</main>;
  if (error || !movie) return <main className="page-container not-found"><h1>{error || '영화를 찾을 수 없어요'}</h1><Button to="/results">추천 결과로</Button></main>;
  const saved = savedIds.some((id) => Number(id) === Number(movie.id));
  const backdrop = movie.backdrop || movie.poster;
  return <main className="detail-page">
    <section className="detail-hero" style={{ backgroundImage: backdrop && !posterFailed ? `linear-gradient(90deg, #151315 8%, #151315e8 42%, #15131555 100%), linear-gradient(0deg, #151315 0%, transparent 55%), url(${backdrop})` : undefined }}>
      <div className="page-container detail-hero-inner"><Link className="back-link" to="/results"><Icon name="back" size={20}/> 추천 결과로</Link><div className="detail-intro"><div className="detail-poster" style={{ backgroundImage: movie.poster && !posterFailed ? `url(${movie.poster})` : undefined }}><span>{(!movie.poster || posterFailed) && movie.title}</span></div>{movie.poster && <img className="image-preload" src={movie.poster} alt="" onError={() => setPosterFailed(true)}/>}<div className="detail-copy"><p className="eyebrow">MOODI MOVIE ARCHIVE</p><h1>{movie.title}</h1><p className="original-title">{movie.originalTitle || ''}</p><div className="detail-meta"><span>{movie.year || '개봉연도 정보 없음'}</span><i>·</i><span>{movie.genres.length ? movie.genres.join(' / ') : '장르 정보 없음'}</span><i>·</i><span><Icon name="clock" size={16}/> {movie.runtime ? `${movie.runtime}분` : '러닝타임 정보 없음'}</span><i>·</i><span className="rating"><Icon name="star" size={16} fill="currentColor"/> {movie.rating == null ? '평점 없음' : movie.rating.toFixed(1)}</span></div><div className="detail-platforms"><strong>볼 수 있는 곳</strong>{movie.platforms.length ? movie.platforms.map((platform) => <span className="platform-tag" key={platform}>{platform}</span>) : <span>{movie.watchProviders?.providerInfoAvailable ? '현재 확인된 OTT 없음' : '한국 OTT 정보를 확인할 수 없어요'}</span>}</div><div className="detail-actions"><Button onClick={() => toggleSaved(movie.id)} variant={saved ? 'secondary' : 'primary'}><Icon name="heart" size={18} fill={saved ? 'currentColor' : 'none'}/>{saved ? '저장됨' : '저장하기'}</Button><Button variant="glass" to="/results"><Icon name="back" size={17}/> 돌아가기</Button></div></div></div></div>
    </section>
    <section className="page-container detail-body"><div className="synopsis-block"><p className="eyebrow">ABOUT THE FILM</p><h2>이야기</h2><p>{movie.synopsis || '등록된 줄거리 정보가 없습니다.'}</p></div><aside className="recommend-reason"><span className="reason-sparkle">✦</span><div><p className="eyebrow">MOVIE INFORMATION</p><h3>TMDB 영화 정보</h3><p>{movie.keywords.length ? movie.keywords.map((keyword) => keyword.name).join(' · ') : '등록된 키워드 정보가 없습니다.'}</p></div></aside></section>
    {similar.length > 0 && <section className="page-container similar-section"><div className="section-heading"><div><p className="eyebrow">KEEP EXPLORING</p><h2>이런 영화는 <span>어때요?</span></h2></div><Link className="text-link" to="/results">추천 결과 보기 <Icon name="arrow" size={16}/></Link></div><div className="movie-grid">{similar.map((item) => <MovieCard key={item.id} movie={item}/>)}</div></section>}
  </main>;
}
