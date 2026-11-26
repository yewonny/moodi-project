
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { movieApi } from '../services/movieApi';
import { toMovie } from '../data/movieAdapter';
import { useAuth } from './AuthContext';
import { supabase } from '../../lib/supabaseClient';

const AppContext = createContext(null);

const read = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export function AppProvider({ children }) {
  const { user } = useAuth();

  const [savedIds, setSavedIds] = useState(() =>
    read('moodi-saved', [])
  );

  const [savedLoading, setSavedLoading] = useState(false);

  const [preferences, setPreferences] = useState(() =>
    read('moodi-preferences', {})
  );

  const [recommendationIds, setRecommendationIds] = useState(() =>
    read('moodi-current-results', [])
  );

  const [recommendationMeta, setRecommendationMeta] = useState(() =>
    read('moodi-current-results-meta', {})
  );

  // 로그인 상태에 따라 저장한 영화 불러오기
  useEffect(() => {
    let active = true;

    const loadFavorites = async () => {
      // 로그아웃 상태: 기존 브라우저 저장 목록 사용
      if (!user) {
        setSavedIds(read('moodi-saved', []));
        setSavedLoading(false);
        return;
      }

      setSavedLoading(true);

      try {
        // 기존 localStorage 저장 목록
        const guestIds = read('moodi-saved', []);

        // 기존 저장 목록을 현재 계정에 이전
        if (guestIds.length > 0) {
          const rows = guestIds.map((id) => ({
            user_id: user.id,
            movie_id: Number(id),
            movie_data: {},
          }));

          const { error: migrationError } = await supabase
            .from('favorites')
            .upsert(rows, {
              onConflict: 'user_id,movie_id',
              ignoreDuplicates: true,
            });

          if (migrationError) {
            throw migrationError;
          }
        }

        // 현재 로그인한 사용자의 저장 목록 가져오기
        const { data, error } = await supabase
          .from('favorites')
          .select('movie_id')
          .eq('user_id', user.id);

        if (error) throw error;

        if (active) {
          const ids = (data || []).map((item) => Number(item.movie_id));
          setSavedIds(ids);
        }
      } catch (error) {
        console.error('저장한 영화 불러오기 실패:', error);

        if (active) {
          setSavedIds(read('moodi-saved', []));
        }
      } finally {
        if (active) {
          setSavedLoading(false);
        }
      }
    };

    loadFavorites();

    return () => {
      active = false;
    };
  }, [user?.id]);

  // 취향 저장
  const savePreferences = (value) => {
    setPreferences(value);
    localStorage.setItem('moodi-preferences', JSON.stringify(value));
  };

  // 영화 저장 및 저장 취소
  const toggleSaved = async (id) => {
    const movieId = Number(id);
    const isSaved = savedIds.some(
      (savedId) => Number(savedId) === movieId
    );

    const nextIds = isSaved
      ? savedIds.filter((savedId) => Number(savedId) !== movieId)
      : [...savedIds, movieId];

    // 화면 먼저 업데이트
    setSavedIds(nextIds);

    // 로그인하지 않은 사용자: localStorage 사용
    if (!user) {
      localStorage.setItem('moodi-saved', JSON.stringify(nextIds));
      return true;
    }

    // 로그인한 사용자: Supabase 사용
    try {
      if (isSaved) {
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('movie_id', movieId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('favorites')
          .upsert(
            {
              user_id: user.id,
              movie_id: movieId,
              movie_data: {},
            },
            {
              onConflict: 'user_id,movie_id',
            }
          );

        if (error) throw error;
      }

      return true;
    } catch (error) {
      console.error('영화 저장 실패:', error);

      // DB 저장 실패 시 화면 상태 되돌리기
      setSavedIds(savedIds);

      return false;
    }
  };

  // 영화 추천
  const generateRecommendations = async (
    relaxRuntime = false,
    criteria = preferences
  ) => {
    const history = read('moodi-recommendation-history', []);

    const response = await movieApi.recommend({
      moods: criteria.moods || [],
      platforms: criteria.platforms || [],
      runtime: criteria.runtime || 'any',
      relaxRuntime,
      relaxConditions: criteria.relaxConditions === true,
      excludeIds: criteria.excludeIds || history,
    });

    const results = (response.results || []).map(toMovie);
    const ids = results.map((movie) => movie.id);

    const meta = {
      shortage: response.shortage || results.length < 3,
      shortageReason: response.shortageReason || null,
      bestMoodMatchCount: response.bestMoodMatchCount ?? null,
      missingPlatforms: response.missingPlatforms || [],
      matchDetails: results.map(
        ({ id, matchedMoods, moodMatchCount, moodMatchTotal }) => ({
          id,
          matchedMoods,
          moodMatchCount,
          moodMatchTotal,
        })
      ),
    };

    setRecommendationIds(ids);
    setRecommendationMeta(meta);

    localStorage.setItem(
      'moodi-current-results',
      JSON.stringify(ids)
    );

    localStorage.setItem(
      'moodi-current-results-meta',
      JSON.stringify(meta)
    );

    localStorage.setItem(
      'moodi-recommendation-history',
      JSON.stringify([...history, ...ids].slice(-100))
    );

    return { results, ...meta };
  };

  const value = useMemo(
    () => ({
      savedIds,
      savedLoading,
      preferences,
      recommendationIds,
      recommendationMeta,
      savePreferences,
      toggleSaved,
      generateRecommendations,
    }),
    [
      savedIds,
      savedLoading,
      preferences,
      recommendationIds,
      recommendationMeta,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);