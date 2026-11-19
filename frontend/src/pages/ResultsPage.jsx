import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icons';
import MovieCard from '../components/ui/MovieCard';
import PageHeading from '../components/ui/PageHeading';
import { movies } from '../data/movies';
import { useApp } from '../state/AppContext';

export default function ResultsPage() {
  const { preferences, recommendationIds, generateRecommendations } = useApp();
  const [relaxed, setRelaxed] = useState(false);
  useEffect(() => { if (!recommendationIds.length) generateRecommendations(); }, []);
  const results = useMemo(() => recommendationIds.map((id) => movies.find((movie) => movie.id === id)).filter(Boolean), [recommendationIds]);
  const moodLabels = (preferences.answers || []).map((answer) => answer.label).filter(Boolean);
  const shortage = results.length < 3;
  const rerun = () => { setRelaxed(false); generateRecommendations(); };
  const relaxConditions = () => { setRelaxed(true); generateRecommendations(true); };
  return <main className="page-container results-page">
    <div className="results-topline"><Link className="back-link" to="/conditions"><Icon name="back" size={20}/> 조건 수정하기</Link><span className="result-count"><span className="sparkle">✦</span> Moodi's picks</span></div>
    {shortage && <div className="shortage-banner"><div><span className="shortage-icon">!</span><p><strong>조건에 맞는 영화를 {results.length}편 찾았어요.</strong><small>{relaxed ? '조건을 완화해 다시 찾아봤지만 후보가 충분하지 않아요.' : '선택한 취향과 조건을 모두 만족하는 영화가 많지 않아요.'}</small></p></div>{!relaxed && <Button variant="secondary" onClick={relaxConditions}>조건을 완화하시겠습니까? <Icon name="arrow" size={16}/></Button>}</div>}
    <div className="results-heading"><PageHeading eyebrow="PICKED FOR YOUR MOOD" title="오늘의 무디 픽" accent="이에요" description="지금의 기분과 선택한 조건에 어울리는 영화예요."/><Button variant="secondary" onClick={rerun}><span className="refresh-icon">↻</span> 다시 추천받기</Button></div>
    <div className="mood-summary"><span>오늘의 마음</span>{moodLabels.map((mood) => <i key={mood}>{mood}</i>)}<span className="summary-separator">·</span><span>한국</span></div>
    {results.length ? <div className="movie-grid results-grid">{results.map((movie, index) => <MovieCard movie={movie} rank={index + 1} key={movie.id}/>)}</div> : <div className="empty-state"><span className="empty-icon">☁</span><h2>아직 딱 맞는 영화를 찾지 못했어요</h2><p>조건을 바꾸거나 조금 느슨하게 설정해볼까요?</p><Button to="/conditions">조건 다시 설정하기</Button></div>}
    <div className="results-bottom"><span>제공 OTT 정보는 한국 기준이며 시점에 따라 달라질 수 있어요.</span><Button to="/conditions" variant="text">조건 바꾸기 <Icon name="arrow" size={16}/></Button></div>
  </main>;
}
