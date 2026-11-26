import { Navigate, Route, Routes } from 'react-router-dom';
import SiteLayout from './components/layout/SiteLayout';
import HomePage from './pages/HomePage';
import TastePage from './pages/TastePage';
import ConditionsPage from './pages/ConditionsPage';
import ResultsPage from './pages/ResultsPage';
import MovieDetailPage from './pages/MovieDetailPage';
import SavedPage from './pages/SavedPage';
import AuthPage from './pages/AuthPage';

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/taste" element={<TastePage />} />
        <Route path="/conditions" element={<ConditionsPage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/movies/:movieId" element={<MovieDetailPage />} />
        <Route path="/saved" element={<SavedPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}