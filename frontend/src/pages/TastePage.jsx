import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ChoiceCard from '../components/ui/ChoiceCard';
import Icon from '../components/ui/Icons';
import ProgressBar from '../components/ui/ProgressBar';
import Button from '../components/ui/Button';
import { tasteQuestions } from '../data/movies';
import { useApp } from '../state/AppContext';

export default function TastePage() {
  const { preferences, savePreferences } = useApp();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(preferences.answers || []);
  const [touchStart, setTouchStart] = useState(null);
  const navigate = useNavigate();
  const question = tasteQuestions[index];
  const choose = (value) => setAnswers((prev) => prev.map((answer, i) => i === index ? value : answer).concat(prev.length <= index ? [value] : []));
  const selected = answers[index];
  const back = () => index ? setIndex((value) => value - 1) : navigate('/');
  const next = () => {
    if (!selected) return;
    if (index < tasteQuestions.length - 1) setIndex((value) => value + 1);
    else {
      const moods = answers.map((answer) => answer?.value).filter(Boolean);
      savePreferences({ ...preferences, answers, moods });
      navigate('/conditions');
    }
  };
  const handleTouchEnd = (event) => {
    if (touchStart === null) return;
    const distance = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(distance) > 50) {
      event.preventDefault();
      choose(distance < 0 ? { value: question.rightValue, label: question.right, side: 'right' } : { value: question.leftValue, label: question.left, side: 'left' });
    }
    setTouchStart(null);
  };
  return <main className="taste-page page-container">
    <Link className="back-link" to={index ? '#' : '/'} onClick={(event) => { if (index) { event.preventDefault(); back(); } }}><Icon name="back" size={20}/> 이전 질문으로</Link>
    <div className="taste-main">
      <ProgressBar current={index + 1} total={tasteQuestions.length}/>
      <div className="taste-title"><p className="eyebrow">YOUR MOOD, YOUR MOVIE</p><h1>{question.before} <span>{question.accent}</span></h1><p>{question.subtitle}</p></div>
      <div className="choice-stage" onTouchStart={(event) => setTouchStart(event.touches[0].clientX)} onTouchEnd={handleTouchEnd}>
        <ChoiceCard image={question.leftImage} title={question.left} caption={question.leftCaption} selected={selected?.side === 'left'} onClick={() => choose({ value: question.leftValue, label: question.left, side: 'left' })}/>
        <div className="versus">VS</div>
        <ChoiceCard image={question.rightImage} title={question.right} caption={question.rightCaption} selected={selected?.side === 'right'} onClick={() => choose({ value: question.rightValue, label: question.right, side: 'right' })}/>
      </div>
      <div className="taste-controls"><button className="round-arrow" aria-label="왼쪽 선택" onClick={() => choose({ value: question.leftValue, label: question.left, side: 'left' })}><Icon name="back" size={25}/></button><span>카드를 누르거나 좌우로 스와이프해 선택하세요</span><button className="round-arrow" aria-label="오른쪽 선택" onClick={() => choose({ value: question.rightValue, label: question.right, side: 'right' })}><Icon name="arrow" size={25}/></button></div>
      <div className="taste-next"><Button variant="secondary" onClick={back}>이전</Button><Button onClick={next} disabled={!selected}>{index === tasteQuestions.length - 1 ? '조건 설정하기' : '다음 질문'} <Icon name="arrow" size={18}/></Button></div>
    </div>
  </main>;
}
