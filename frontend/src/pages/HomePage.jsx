import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icons';
import PageHeading from '../components/ui/PageHeading';
import { useApp } from '../state/AppContext';
import MovieCard from '../components/ui/MovieCard';
import { movieApi } from '../services/movieApi';
import { toMovie } from '../data/movieAdapter';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  useEffect(() => { let active = true; movieApi.popular().then((data) => { if (active) { setFeatured((data.results || []).map(toMovie)); setStatus('ready'); } }).catch((reason) => { if (active) { setError(reason.message); setStatus('error'); } }); return () => { active = false; }; }, []);
  return <main>
    <section className="home-hero">
      <div className="hero-orb orb-one"/><div className="hero-orb orb-two"/>
      <div className="hero-content">
        <p className="eyebrow"><span className="sparkle">✦</span> 오늘의 기분을 영화로</p>
        <h1>오늘은 <span>어떤 영화</span>가<br className="desktop-break"/> 끌리나요?</h1>
        <p className="hero-description">지금의 기분을 고르면, 딱 맞는 이야기를 찾아드릴게요.</p>
        <Button to="/taste" className="hero-cta">내 취향으로 영화 찾기 <Icon name="arrow" size={19}/></Button>
        <div className="hero-note"><span className="note-dash"/> 1분이면 충분해요 <span className="note-dot">·</span> 로그인 없이 바로 시작</div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="art-glow"/>
        <div className="floating-poster poster-back"><span>오늘의<br/>장면</span><i>MOOD FILM</i></div>
        <div className="floating-poster poster-front"><span>지금,<br/>우리의<br/><em>기분</em></span><i>THE MOOD OF TODAY</i></div>
        <div className="art-sticker">오늘의<br/>무디 픽 <b>♥</b></div>
      </div>
      <div className="hero-scroll">SCROLL TO EXPLORE <span>↓</span></div>
    </section>

    <section className="section home-how page-container">
      <div className="section-heading"><div><p className="eyebrow">A LITTLE GUIDE</p><h2>영화 고르기, <span>이렇게 쉬워요</span></h2></div><p>복잡한 검색 대신<br/>오늘의 마음을 따라가 보세요.</p></div>
      <div className="steps-grid">
        {[['01', '기분을 골라요', '둘 중 더 끌리는 선택지를 골라주세요.'], ['02', '조건을 더해요', '러닝타임과 보고 싶은 플랫폼을 선택해요.'], ['03', '오늘의 영화를 만나요', '당신의 오늘에 어울리는 영화를 추천해요.']].map(([num, title, text]) => <article className="step-card" key={num}><span className="step-number">{num}</span><div className="step-icon">{num === '01' ? '✦' : num === '02' ? '⌁' : '✧'}</div><h3>{title}</h3><p>{text}</p></article>)}
      </div>
    </section>

    <section className="section home-picks page-container">
      <div className="section-heading"><div><p className="eyebrow">A LITTLE INSPIRATION</p><h2>지금 많이 찾는 <span>무디 픽</span></h2></div><Link className="text-link" to="/results">추천 더 보기 <Icon name="arrow" size={16}/></Link></div>
      {status === 'loading' && <p className="async-message">영화 정보를 불러오고 있어요…</p>}{status === 'error' && <p className="async-message" role="alert">{error}</p>}{status === 'ready' && (featured.length ? <div className="movie-grid">{featured.map((movie, index) => <MovieCard movie={movie} rank={index + 1} key={movie.id}/>)}</div> : <p className="async-message">지금 표시할 영화가 없어요.</p>)}
    </section>
    <section className="home-bottom-cta"><p className="eyebrow">YOUR NEXT MOVIE IS WAITING</p><h2>오늘의 기분을<br/><span>영화로 만나보세요.</span></h2><Button to="/taste" variant="light">추천 시작하기 <Icon name="arrow" size={18}/></Button></section>
  </main>;
}
