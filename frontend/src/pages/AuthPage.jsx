
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../state/AuthContext';

export default function AuthPage() {
  const { signUp, signIn } = useAuth();
  const navigate = useNavigate();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (isSignUp) {
        const data = await signUp(email, password);

        if (data.session) {
          navigate('/');
        } else {
          setMessage('인증 이메일을 보냈어요. 이메일을 확인해 주세요!');
        }
      } else {
        await signIn(email, password);
        navigate('/');
      }
    } catch (err) {
      setError(err.message || '요청을 처리하지 못했어요.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-background-glow" />

      <section className="auth-container">
        <div className="auth-brand">
          Moodi<span>•</span>
        </div>

        <div className="auth-heading">
          <span className="auth-eyebrow">
            {isSignUp ? 'JOIN MOODI' : 'WELCOME BACK'}
          </span>

          <h1>
            {isSignUp
              ? <>Moodi와 함께<br />시작해 볼까요?</>
              : <>다시 만나서<br /><span>반가워요.</span></>
            }
          </h1>

          <p>
            {isSignUp
              ? '나만의 영화 취향을 발견할 준비가 되었나요?'
              : '오늘의 기분에 어울리는 영화를 만나보세요.'
            }
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="auth-email">이메일</label>
            <input
              id="auth-email"
              type="email"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="auth-password">비밀번호</label>
            <input
              id="auth-password"
              type="password"
              placeholder="6자 이상 입력해 주세요"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              required
            />
          </div>

          {error && (
            <p className="auth-message auth-error">{error}</p>
          )}

          {message && (
            <p className="auth-message auth-success">{message}</p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? '잠시만 기다려 주세요...'
              : isSignUp
                ? '회원가입하기'
                : '로그인하기'
            }
            {!loading && <span>→</span>}
          </button>
        </form>

        <div className="auth-switch">
          <span>
            {isSignUp
              ? '이미 계정이 있으신가요?'
              : '아직 Moodi 회원이 아니신가요?'
            }
          </span>

          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
              setMessage('');
            }}
          >
            {isSignUp ? '로그인하기' : '회원가입하기'}
          </button>
        </div>

        <div className="auth-bottom">
          <span />
          <p>YOUR MOOD, YOUR FILM.</p>
          <span />
        </div>
      </section>
    </main>
  );
}
