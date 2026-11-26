
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../state/AuthContext';

export default function SiteLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const { user, isLoggedIn, loading, signOut } = useAuth();

  const recommendationActive = ['/taste', '/conditions', '/results'].includes(
    location.pathname
  );

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('로그아웃 실패:', error);
      alert('로그아웃에 실패했습니다. 다시 시도해 주세요.');
    }
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <NavLink to="/" className="wordmark" aria-label="Moodi 홈">
          Moodi<span>•</span>
        </NavLink>

        <nav className="main-nav" aria-label="주요 메뉴">
          <NavLink to="/" end>
            홈
          </NavLink>

          <NavLink
            to="/taste"
            className={recommendationActive ? 'active' : ''}
          >
            추천받기
          </NavLink>

          <NavLink to="/saved">
            저장한 영화
          </NavLink>
        </nav>

        <div className="auth-menu">
          {!loading && (
            isLoggedIn ? (
              <>
                <span className="user-email">
                  {user?.email}
                </span>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="logout-button"
                >
                  로그아웃
                </button>
              </>
            ) : (
              <NavLink to="/login" className="login-link">
                로그인
              </NavLink>
            )
          )}
        </div>

        <NavLink
          to="/saved"
          className="mobile-saved"
          aria-label="저장한 영화"
        >
          ♡
        </NavLink>
      </header>

      <Outlet />

      <footer className="site-footer">
        <span className="footer-mark">Moodi</span>
        <span>오늘의 기분에 어울리는 영화</span>
      </footer>
    </div>
  );
}
