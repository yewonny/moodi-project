import { Link, useParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icons';
import MovieCard from '../components/ui/MovieCard';
import { getMovie, movies } from '../data/movies';
import { useApp } from '../state/AppContext';

export default function MovieDetailPage() {
  const { movieId } = useParams();
  const movie = getMovie(movieId);
  const { savedIds, toggleSaved } = useApp();
  if (!movie) return <main className="page-container not-found"><h1>영화를 찾을 수 없어요</h1><Button to="/results">추천 결과로</Button></main>;
  const saved = savedIds.includes(movie.id);
  const similar = movies.filter((candidate) => candidate.id !== movie.id && candidate.genres.some((genre) => movie.genres.includes(genre))).slice(0, 3);
  return <main className="detail-page">
    <section className="detail-hero" style={{ '--detail-accent': movie.accent, backgroundImage: movie.backdrop ? `linear-gradient(90deg, #151315 8%, #151315e8 42%, #15131555 100%), linear-gradient(0deg, #151315 0%, transparent 55%), url(${movie.backdrop})` : undefined }}>
      <div className="page-container detail-hero-inner"><Link className="back-link" to="/results"><Icon name="back" size={20}/> 추천 결과로</Link><div className="detail-intro"><div className="detail-poster" style={{ backgroundImage: movie.poster || movie.backdrop ? `url(${movie.poster || movie.backdrop})` : undefined }}><span>{!movie.poster && !movie.backdrop && movie.title}</span></div><div className="detail-copy"><p className="eyebrow">MOODI MOVIE ARCHIVE</p><h1>{movie.title}</h1><p className="original-title">{movie.originalTitle}</p><div className="detail-meta"><span>{movie.year}</span><i>·</i><span>{movie.genres.join(' / ')}</span><i>·</i><span><Icon name="clock" size={16}/> {movie.runtime}분</span><i>·</i><span className="rating"><Icon name="star" size={16} fill="currentColor"/> {movie.rating}</span></div><div className="detail-platforms"><strong>볼 수 있는 곳</strong>{movie.platforms.map((platform) => <span className="platform-tag" key={platform}>{platform}</span>)}</div><div className="detail-actions"><Button onClick={() => toggleSaved(movie.id)} variant={saved ? 'secondary' : 'primary'}><Icon name="heart" size={18} fill={saved ? 'currentColor' : 'none'}/>{saved ? '저장됨' : '저장하기'}</Button><Button variant="glass" to="/results"><Icon name="back" size={17}/> 돌아가기</Button></div></div></div></div>
    </section>
    <section className="page-container detail-body"><div className="synopsis-block"><p className="eyebrow">ABOUT THE FILM</p><h2>이야기</h2><p>{movie.synopsis}</p></div><aside className="recommend-reason"><span className="reason-sparkle">✦</span><div><p className="eyebrow">WHY THIS MOVIE</p><h3>오늘의 기분에 어울려요</h3><p>{(movie.mood || []).slice(0, 2).join(' · ')}를 좋아하는 당신에게, 오래 마음에 남을 이야기를 골랐어요.</p></div></aside></section>
    {similar.length > 0 && <section className="page-container similar-section"><div className="section-heading"><div><p className="eyebrow">KEEP EXPLORING</p><h2>이런 영화는 <span>어때요?</span></h2></div><Link className="text-link" to="/results">추천 결과 보기 <Icon name="arrow" size={16}/></Link></div><div className="movie-grid">{similar.map((item) => <MovieCard key={item.id} movie={item}/>)}</div></section>}
  </main>;
}
