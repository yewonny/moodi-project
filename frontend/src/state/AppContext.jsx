import { createContext, useContext, useMemo, useState } from 'react';
import { movieApi } from '../services/movieApi';
import { toMovie } from '../data/movieAdapter';

const AppContext = createContext(null);
const read = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
};

export function AppProvider({ children }) {
  const [savedIds, setSavedIds] = useState(() => read('moodi-saved', []));
  const [preferences, setPreferences] = useState(() => read('moodi-preferences', {}));
  const [recommendationIds, setRecommendationIds] = useState(() => read('moodi-current-results', []));
  const [recommendationMeta, setRecommendationMeta] = useState(() => read('moodi-current-results-meta', {}));

  const savePreferences = (value) => {
    setPreferences(value);
    localStorage.setItem('moodi-preferences', JSON.stringify(value));
  };
  const toggleSaved = (id) => setSavedIds((current) => {
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    localStorage.setItem('moodi-saved', JSON.stringify(next));
    return next;
  });
  const generateRecommendations = async (relaxRuntime = false, criteria = preferences) => {
    const history = read('moodi-recommendation-history', []);
    const response = await movieApi.recommend({ moods: criteria.moods || [], platforms: criteria.platforms || [], runtime: criteria.runtime || 'any', relaxRuntime, relaxConditions: criteria.relaxConditions === true, excludeIds: criteria.excludeIds || history });
    const results = (response.results || []).map(toMovie);
    const ids = results.map((movie) => movie.id);
    const meta = {
      shortage: response.shortage || results.length < 3,
      shortageReason: response.shortageReason || null,
      bestMoodMatchCount: response.bestMoodMatchCount ?? null,
      missingPlatforms: response.missingPlatforms || [],
      matchDetails: results.map(({ id, matchedMoods, moodMatchCount, moodMatchTotal }) => ({ id, matchedMoods, moodMatchCount, moodMatchTotal })),
    };
    setRecommendationIds(ids);
    setRecommendationMeta(meta);
    localStorage.setItem('moodi-current-results', JSON.stringify(ids));
    localStorage.setItem('moodi-current-results-meta', JSON.stringify(meta));
    localStorage.setItem('moodi-recommendation-history', JSON.stringify([...history, ...ids].slice(-100)));
    return { results, ...meta };
  };

  const value = useMemo(() => ({ savedIds, preferences, recommendationIds, recommendationMeta, savePreferences, toggleSaved, generateRecommendations }), [savedIds, preferences, recommendationIds, recommendationMeta]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
