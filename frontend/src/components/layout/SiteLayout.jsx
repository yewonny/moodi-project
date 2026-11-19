import { NavLink, Outlet, useLocation } from 'react-router-dom';

export default function SiteLayout() {
  const location = useLocation();
  const recommendationActive = ['/taste', '/conditions', '/results'].includes(location.pathname);
  return <div className="app-shell">
    <header className="site-header">
      <NavLink to="/" className="wordmark" aria-label="Moodi 홈">Moodi<span>•</span></NavLink>
      <nav className="main-nav" aria-label="주요 메뉴">
        <NavLink to="/" end>홈</NavLink>
        <NavLink to="/taste" className={recommendationActive ? 'active' : ''}>추천받기</NavLink>
        <NavLink to="/saved">저장한 영화</NavLink>
      </nav>
      <NavLink to="/saved" className="mobile-saved" aria-label="저장한 영화">♡</NavLink>
    </header>
    <Outlet />
    <footer className="site-footer"><span className="footer-mark">Moodi</span><span>오늘의 기분에 어울리는 영화</span></footer>
  </div>;
}
