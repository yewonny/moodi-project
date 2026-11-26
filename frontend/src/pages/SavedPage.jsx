
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';

import Button from '../components/ui/Button';
import Icon from '../components/ui/Icons';
import MovieCard from '../components/ui/MovieCard';
import PageHeading from '../components/ui/PageHeading';

import { useApp } from '../state/AppContext';
import { movieApi } from '../services/movieApi';
import { toMovie } from '../data/movieAdapter';

export default function SavedPage() {
  const { savedIds, savedLoading } = useApp();

  const [savedMovies, setSavedMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    if (savedLoading) {
      setLoading(true);
      return () => {
        active = false;
      };
    }

    const loadSavedMovies = async () => {
      setLoading(true);
      setError('');

      try {
        const results = await Promise.allSettled(
          savedIds.map((id) => movieApi.detail(id))
        );

        if (!active) return;

        const valid = results
          .filter((result) => result.status === 'fulfilled')
          .map((result) => toMovie(result.value));

        setSavedMovies(valid);

        if (results.some((result) => result.status === 'rejected')) {
          setError('일부 저장 영화 정보를 불러오지 못했습니다.');
        }
      } catch (err) {
        console.error('저장한 영화 불러오기 실패:', err);
        if (active) {
          setError('저장한 영화 정보를 불러오지 못했습니다.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadSavedMovies();

    return () => {
      active = false;
    };
  }, [savedIds, savedLoading]);

  return (
    <main className="page-container saved-page">
      <div className="saved-head">
        <PageHeading
          eyebrow="YOUR COLLECTION"
          title="저장한"
          accent="영화"
          description="마음에 담아둔 영화들을 여기서 다시 만날 수 있어요."
        />

        <span className="saved-total">
          <b>{savedMovies.length}</b> FILMS
        </span>
      </div>

      {loading && (
        <p className="async-message">
          저장한 영화 정보를 불러오고 있어요…
        </p>
      )}

      {!loading && error && (
        <p className="async-message" role="alert">
          {error}
        </p>
      )}

      {!loading && savedMovies.length > 0 && (
        <>
          <div className="saved-toolbar">
            <span>
              총 <b>{savedMovies.length}</b>편의 영화
            </span>

            <Link to="/taste" className="text-link">
              새 영화 찾기 <Icon name="arrow" size={16} />
            </Link>
          </div>

          <div className="movie-grid">
            {savedMovies.map((movie, index) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                rank={index + 1}
              />
            ))}
          </div>
        </>
      )}

      {!loading && savedIds.length === 0 && (
        <div className="empty-state saved-empty">
          <div className="empty-heart">
            <Icon name="heart" size={28} />
          </div>

          <p className="eyebrow">YOUR MOVIE SHELF</p>

          <h2>아직 저장한 영화가 없어요</h2>

          <p>
            마음에 드는 영화를 발견하면
            <br />
            하트 버튼을 눌러 이곳에 담아보세요.
          </p>

          <Button to="/taste">
            오늘의 영화 찾기 <Icon name="arrow" size={17} />
          </Button>
        </div>
      )}

      {!loading &&
        savedIds.length > 0 &&
        !savedMovies.length &&
        !error && (
          <p className="async-message">
            저장된 영화 정보를 찾을 수 없어요. 영화가 삭제되었거나
            이전 버전에서 저장된 목록일 수 있습니다.
          </p>
        )}
    </main>
  );
}