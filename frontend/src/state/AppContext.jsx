import { createContext, useContext, useMemo, useState } from 'react';
import { movies } from '../data/movies';

const AppContext = createContext(null);
const read = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
};

export function AppProvider({ children }) {
  const [savedIds, setSavedIds] = useState(() => read('moodi-saved', []));
  const [preferences, setPreferences] = useState(() => read('moodi-preferences', {}));
  const [recommendationIds, setRecommendationIds] = useState(() => read('moodi-current-results', []));

  const savePreferences = (value) => {
    setPreferences(value);
    localStorage.setItem('moodi-preferences', JSON.stringify(value));
  };
  const toggleSaved = (id) => setSavedIds((current) => {
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    localStorage.setItem('moodi-saved', JSON.stringify(next));
    return next;
  });
  const generateRecommendations = (relaxed = false, criteria = preferences) => {
    const selectedMoods = criteria.moods || [];
    const selectedPlatforms = criteria.platforms || [];
    const runtime = criteria.runtime || 'any';
    let pool = movies.filter((movie) => {
      const moodMatch = !selectedMoods.length || movie.mood.some((mood) => selectedMoods.includes(mood));
      const platformMatch = !selectedPlatforms.length || movie.platforms.some((platform) => selectedPlatforms.includes(platform));
      const runtimeMatch = runtime === 'any' || (runtime === 'under90' ? movie.runtime <= 90 : runtime === '90to120' ? movie.runtime > 90 && movie.runtime <= 120 : movie.runtime > 120);
      return moodMatch && platformMatch && (relaxed || runtimeMatch);
    });
    pool = pool.sort((a, b) => {
      const score = (movie) => movie.mood.filter((mood) => selectedMoods.includes(mood)).length;
      return score(b) - score(a) || b.rating - a.rating;
    });
    const history = read('moodi-recommendation-history', []);
    const unseen = pool.filter((movie) => !history.includes(movie.id));
    if (unseen.length >= 3) pool = unseen;
    const result = pool.slice(0, 3).map((movie) => movie.id);
    setRecommendationIds(result);
    localStorage.setItem('moodi-current-results', JSON.stringify(result));
    localStorage.setItem('moodi-recommendation-history', JSON.stringify([...history, ...result].slice(-movies.length)));
    return result;
  };

  const value = useMemo(() => ({ savedIds, preferences, recommendationIds, savePreferences, toggleSaved, generateRecommendations }), [savedIds, preferences, recommendationIds]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
