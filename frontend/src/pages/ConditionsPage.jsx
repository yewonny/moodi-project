import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icons';
import PageHeading from '../components/ui/PageHeading';
import { platforms } from '../data/movies';
import { useApp } from '../state/AppContext';

const runtimeOptions = [
  { id: 'under90', title: '90분 이하', text: '짧고 가볍게' },
  { id: '90to120', title: '90~120분', text: '딱 좋은 러닝타임' },
  { id: 'over120', title: '120분 초과', text: '깊게 빠져들기' },
  { id: 'any', title: '상관없음', text: '영화에 맡길게요' },
];

export default function ConditionsPage() {
  const { preferences, savePreferences, generateRecommendations } = useApp();
  const [runtime, setRuntime] = useState(preferences.runtime || 'any');
  const [selectedPlatforms, setSelectedPlatforms] = useState(preferences.platforms || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const selectedMoodLabels = (preferences.answers || []).map((answer) => answer.label).filter(Boolean);
  const togglePlatform = (platform) => setSelectedPlatforms((current) => current.includes(platform) ? current.filter((item) => item !== platform) : [...current, platform]);
  const reset = () => { setRuntime('any'); setSelectedPlatforms([]); };
  const start = async () => {
    setLoading(true); setError('');
    savePreferences({ ...preferences, runtime, platforms: selectedPlatforms });
    try { const result = await generateRecommendations(false, { ...preferences, runtime, platforms: selectedPlatforms }); navigate('/results', { state: { results: result.results, shortage: result.shortage, shortageReason: result.shortageReason, bestMoodMatchCount: result.bestMoodMatchCount, missingPlatforms: result.missingPlatforms } }); }
    catch (reason) { setError(reason.message); }
    finally { setLoading(false); }
  };
  return <main className="page-container conditions-page">
    <Link className="back-link" to="/taste"><Icon name="back" size={20}/> 취향 다시 고르기</Link>
    <div className="conditions-layout">
      <div className="conditions-main">
        <PageHeading eyebrow="ONE MORE THING" title="어떤 조건으로" accent="찾아볼까요?" description="보고 싶은 시간과 플랫폼을 골라주세요. 건너뛰어도 괜찮아요."/>
        <section className="condition-section"><div className="condition-title"><span className="condition-index">01</span><div><h2>러닝타임</h2><p>오늘은 어느 정도 길이가 좋으세요?</p></div></div><div className="runtime-options">{runtimeOptions.map((option) => <button key={option.id} className={`runtime-option ${runtime === option.id ? 'selected' : ''}`} onClick={() => setRuntime(option.id)}><span className="selection-dot">{runtime === option.id && <i/>}</span><strong>{option.title}</strong><small>{option.text}</small></button>)}</div></section>
        <section className="condition-section"><div className="condition-title"><span className="condition-index">02</span><div><h2>볼 수 있는 플랫폼</h2><p>선택한 플랫폼 중 한 곳에서 볼 수 있는 영화를 찾아요.</p></div></div><div className="platform-options">{platforms.map((platform, index) => <button key={platform} className={`platform-option ${selectedPlatforms.includes(platform) ? 'selected' : ''}`} onClick={() => togglePlatform(platform)}><span className={`platform-logo platform-logo-${index}`}>{['N', 'W', 't', '웨', 'D+', 'c', 'tv'][index]}</span><span>{platform}</span>{selectedPlatforms.includes(platform) && <Icon name="check" size={17}/>}</button>)}</div><p className="field-hint">아무것도 선택하지 않으면 모든 플랫폼에서 찾아볼게요.</p></section>
        {error && <p role="alert" className="async-message">{error}</p>}<div className="condition-actions"><button className="text-button" onClick={reset}><Icon name="close" size={16}/> 조건 초기화</button><Button onClick={start} disabled={loading}>{loading ? '영화를 찾고 있어요…' : <>추천 결과 보기 <Icon name="arrow" size={18}/></>}</Button></div>
      </div>
      <aside className="condition-summary"><p className="eyebrow">YOUR PICKS</p><h3>오늘의 선택</h3><div className="summary-block"><span>오늘의 마음</span><div className="summary-tags">{selectedMoodLabels.length ? selectedMoodLabels.map((mood) => <i key={mood}>{mood}</i>) : <i>아직 선택 전이에요</i>}</div></div><div className="summary-block"><span>러닝타임</span><strong>{runtimeOptions.find((option) => option.id === runtime)?.title}</strong></div><div className="summary-block"><span>플랫폼</span><div className="summary-tags">{selectedPlatforms.length ? selectedPlatforms.map((platform) => <i key={platform}>{platform}</i>) : <strong>모든 플랫폼</strong>}</div></div><div className="summary-foot"><span className="sparkle">✦</span> 조건은 나중에 다시 바꿀 수 있어요</div></aside>
    </div>
  </main>;
}
