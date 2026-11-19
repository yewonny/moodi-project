import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icons';
import MovieCard from '../components/ui/MovieCard';
import PageHeading from '../components/ui/PageHeading';
import { movies } from '../data/movies';
import { useApp } from '../state/AppContext';

export default function SavedPage() {
  const { savedIds } = useApp();
  const savedMovies = savedIds.map((id) => movies.find((movie) => movie.id === id)).filter(Boolean);
  return <main className="page-container saved-page">
    <div className="saved-head"><PageHeading eyebrow="YOUR COLLECTION" title="저장한" accent="영화" description="마음에 담아둔 영화들을 여기서 다시 만날 수 있어요."/><span className="saved-total"><b>{savedMovies.length}</b> FILMS</span></div>
    {savedMovies.length ? <><div className="saved-toolbar"><span>총 <b>{savedMovies.length}</b>편의 영화</span><Link to="/taste" className="text-link">새 영화 찾기 <Icon name="arrow" size={16}/></Link></div><div className="movie-grid">{savedMovies.map((movie, index) => <MovieCard key={movie.id} movie={movie} rank={index + 1}/>)}</div></> : <div className="empty-state saved-empty"><div className="empty-heart"><Icon name="heart" size={28}/></div><p className="eyebrow">YOUR MOVIE SHELF</p><h2>아직 저장한 영화가 없어요</h2><p>마음에 드는 영화를 발견하면<br/>하트 버튼을 눌러 이곳에 담아보세요.</p><Button to="/taste">오늘의 영화 찾기 <Icon name="arrow" size={17}/></Button></div>}
  </main>;
}
