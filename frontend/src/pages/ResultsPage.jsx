import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icons';
import MovieCard from '../components/ui/MovieCard';
import PageHeading from '../components/ui/PageHeading';
import { useApp } from '../state/AppContext';
import { movieApi } from '../services/movieApi';
import { toMovie } from '../data/movieAdapter';

export default function ResultsPage() {
  const { preferences, recommendationIds, recommendationMeta, generateRecommendations } = useApp();
  const location = useLocation();
  const [results, setResults] = useState(location.state?.results || []);
  const [shortage, setShortage] = useState(location.state?.shortage ?? recommendationMeta.shortage ?? false);
  const [missingPlatforms, setMissingPlatforms] = useState(location.state?.missingPlatforms || recommendationMeta.missingPlatforms || []);
  const [shortageReason, setShortageReason] = useState(location.state?.shortageReason || recommendationMeta.shortageReason || null);
  const [bestMoodMatchCount, setBestMoodMatchCount] = useState(location.state?.bestMoodMatchCount ?? recommendationMeta.bestMoodMatchCount ?? null);
  const [loading, setLoading] = useState(!location.state?.results);
  const [error, setError] = useState('');
  const [relaxed, setRelaxed] = useState(false);
  const moods = (preferences.answers || []).map((answer) => answer.value).filter(Boolean);
  const load = async (relax = false, exclude = []) => {
    setLoading(true); setError('');
    try { const response = await generateRecommendations(false, { ...preferences, moods, relaxConditions: relax, excludeIds: exclude }); setResults(response.results); setShortage(response.shortage); setMissingPlatforms(response.missingPlatforms); setShortageReason(response.shortageReason); setBestMoodMatchCount(response.bestMoodMatchCount); setRelaxed(relax); }
    catch (reason) { setError(reason.message); }
    finally { setLoading(false); }
  };
  useEffect(() => {
    if (!location.state?.results && recommendationIds.length) {
      Promise.all(recommendationIds.map((id) => movieApi.detail(id)))
        .then((items) => {
          const matchDetails = new Map((recommendationMeta.matchDetails || []).map((item) => [String(item.id), item]));
          setResults(items.map((item) => ({ ...toMovie(item), ...(matchDetails.get(String(item.id)) || {}) })));
        })
        .catch((reason) => setError(reason.message)).finally(() => setLoading(false));
    } else if (!location.state?.results && !recommendationIds.length) load(false);
  // Initial restore only. Explicit actions call load directly.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const moodLabels = moods;
  return <main className="page-container results-page">
    <div className="results-topline"><Link className="back-link" to="/conditions"><Icon name="back" size={20}/> 조건 수정하기</Link><span className="result-count"><span className="sparkle">✦</span> Moodi's picks</span></div>
    {shortage && !loading && <div className="shortage-banner"><div><span className="shortage-icon">!</span><p><strong>조건에 맞는 영화를 {results.length}편 찾았어요.</strong><small>{missingPlatforms.length ? `TMDB에서 제공 정보를 확인할 수 없는 플랫폼: ${missingPlatforms.join(', ')}` : shortageReason === 'fewer_movies_at_best_mood_match' ? `가장 높은 일치 점수(${bestMoodMatchCount}/${moods.length})를 받은 한국 OTT 영화가 ${results.length}편이에요. 일치 점수가 낮은 영화는 섞지 않았어요.` : shortageReason === 'insufficient_korean_availability' ? '한국에서 시청할 수 있는 OTT 제공 정보가 확인된 후보가 부족해요.' : relaxed ? '조건을 완화한 뒤에도 후보가 충분하지 않아요.' : '선택한 취향과 시청 조건을 만족하는 후보가 3편보다 적어요.'}</small></p></div>{!relaxed && <Button variant="secondary" onClick={() => load(true)}>조건을 완화하시겠습니까? <Icon name="arrow" size={16}/></Button>}</div>}{relaxed && !shortage && <div className="shortage-banner"><p><strong>요청에 따라 러닝타임·선택 플랫폼 조건을 완화했어요.</strong><small>취향 일치 기준과 한국 OTT 제공 조건은 유지합니다.</small></p></div>}
    <div className="results-heading"><PageHeading eyebrow="PICKED FOR YOUR MOOD" title="오늘의 무디 픽" accent="이에요" description="지금의 기분과 선택한 조건에 어울리는 영화예요."/><Button variant="secondary" disabled={loading} onClick={() => load(false, recommendationIds)}><span className="refresh-icon">↻</span> 다시 추천받기</Button></div>
    <div className="mood-summary"><span>오늘의 마음</span>{moodLabels.map((mood) => <i key={mood}>{mood}</i>)}<span className="summary-separator">·</span><span>한국</span></div>
    <p className="recommendation-logic">선택한 취향 5개 중 TMDB 장르와 일치하는 개수를 계산해, 가장 많이 맞는 영화부터 추천합니다. 각 카드에서 일치한 취향을 확인할 수 있어요.</p>
    {loading ? <p className="async-message" aria-live="polite">TMDB 영화 정보를 불러오고 있어요…</p> : error ? <div className="empty-state" role="alert"><h2>영화 정보를 불러오지 못했어요</h2><p>{error}</p><Button onClick={() => load(false)}>다시 시도하기</Button></div> : results.length ? <div className="movie-grid results-grid">{results.map((movie, index) => <MovieCard movie={movie} rank={index + 1} key={movie.id}/>)}</div> : <div className="empty-state"><span className="empty-icon">☁</span><h2>아직 딱 맞는 영화를 찾지 못했어요</h2><p>조건을 바꾸거나 조금 느슨하게 설정해볼까요?</p><Button to="/conditions">조건 다시 설정하기</Button></div>}
    <div className="results-bottom"><span>제공 OTT 정보는 한국 기준이며 시점에 따라 달라질 수 있어요.</span><Button to="/conditions" variant="text">조건 바꾸기 <Icon name="arrow" size={16}/></Button></div>
  </main>;
}
