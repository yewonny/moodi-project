import { Router } from 'express';
import { ApiError, asyncHandler } from '../lib/errors.js';
import { createMovieService } from '../services/movieService.js';

const parsePage = (value) => {
  if (value === undefined) return 1;
  if (!/^\d+$/.test(value)) throw new ApiError(400, 'INVALID_PAGE', 'page는 1부터 500 사이의 정수여야 합니다.');
  const page = Number(value);
  if (page < 1 || page > 500) throw new ApiError(400, 'INVALID_PAGE', 'page는 1부터 500 사이의 정수여야 합니다.');
  return page;
};

export function createMovieRouter(movieService = createMovieService()) {
  const router = Router();

  router.get('/search', asyncHandler(async (req, res) => {
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!query) throw new ApiError(400, 'QUERY_REQUIRED', '검색어 q를 입력해 주세요.');
    if (query.length > 100) throw new ApiError(400, 'QUERY_TOO_LONG', '검색어는 100자 이내로 입력해 주세요.');
    const page = parsePage(req.query.page);
    res.json(await movieService.searchMovies(query, page));
  }));

  router.get('/popular', asyncHandler(async (req, res) => {
    res.json(await movieService.getPopularMovies(3));
  }));

  router.post('/recommendations', asyncHandler(async (req, res) => {
    const body = req.body || {};
    const allowedPlatforms = ['넷플릭스', '왓챠', '티빙', '웨이브', '디즈니 플러스', '쿠팡플레이', '애플티비'];
    const platforms = Array.isArray(body.platforms) ? body.platforms.filter((item) => allowedPlatforms.includes(item)) : [];
    const moods = Array.isArray(body.moods) ? body.moods.filter((item) => typeof item === 'string').slice(0, 10) : [];
    const runtimeOptions = ['under90', '90to120', 'over120', 'any'];
    const runtime = runtimeOptions.includes(body.runtime) ? body.runtime : 'any';
    const excludeIds = Array.isArray(body.excludeIds) ? body.excludeIds.filter((id) => /^\d+$/.test(String(id))).map(Number).slice(0, 100) : [];
    res.json(await movieService.getRecommendations({ moods, platforms, runtime, relaxRuntime: body.relaxRuntime === true, relaxConditions: body.relaxConditions === true, excludeIds }));
  }));

  router.get('/:movieId/similar', asyncHandler(async (req, res) => {
    if (!/^\d+$/.test(req.params.movieId) || Number(req.params.movieId) < 1) throw new ApiError(400, 'INVALID_MOVIE_ID', 'movieId는 양의 정수여야 합니다.');
    res.json(await movieService.getSimilarMovies(Number(req.params.movieId), 3));
  }));

  router.get('/:movieId', asyncHandler(async (req, res) => {
    if (!/^\d+$/.test(req.params.movieId) || !Number.isSafeInteger(Number(req.params.movieId)) || Number(req.params.movieId) < 1) {
      throw new ApiError(400, 'INVALID_MOVIE_ID', 'movieId는 양의 정수여야 합니다.');
    }
    res.json(await movieService.getMovieDetails(Number(req.params.movieId)));
  }));

  return router;
}
