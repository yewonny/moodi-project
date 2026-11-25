import { ApiError } from './errors.js';

const API_BASE_URL = 'https://api.themoviedb.org/3';
const DEFAULT_TIMEOUT_MS = 8000;

export function createTmdbClient({
  token = process.env.TMDB_ACCESS_TOKEN,
  fetchImpl = globalThis.fetch,
  timeoutMs = Number(process.env.TMDB_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS,
} = {}) {
  async function request(path, params = {}) {
    const accessToken = typeof token === 'string' ? token.trim() : '';
    if (!accessToken) {
      throw new ApiError(503, 'TMDB_NOT_CONFIGURED', 'TMDB API 인증 정보가 설정되지 않았습니다.');
    }
    if (typeof fetchImpl !== 'function') {
      throw new ApiError(500, 'FETCH_UNAVAILABLE', '이 Node.js 환경에서는 fetch를 사용할 수 없습니다.');
    }

    const url = new URL(`${API_BASE_URL}${path}`);
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
    }

    let response;
    try {
      response = await fetchImpl(url, {
        method: 'GET',
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      if (error.name === 'TimeoutError' || error.name === 'AbortError') {
        throw new ApiError(504, 'TMDB_TIMEOUT', 'TMDB 응답 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요.');
      }
      throw new ApiError(502, 'TMDB_UNAVAILABLE', 'TMDB에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.');
    }

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new ApiError(502, 'TMDB_INVALID_RESPONSE', 'TMDB에서 올바르지 않은 응답을 받았습니다.');
    }

    if (!response.ok) {
      if (response.status === 404 && path.startsWith('/movie/')) {
        throw new ApiError(404, 'MOVIE_NOT_FOUND', '요청한 영화를 찾을 수 없습니다.');
      }
      if (response.status === 429) {
        throw new ApiError(503, 'TMDB_RATE_LIMITED', 'TMDB 요청 한도에 도달했습니다. 잠시 후 다시 시도해 주세요.', {
          retryAfter: response.headers.get('retry-after') || null,
        });
      }
      if (response.status === 401 || response.status === 403) {
        throw new ApiError(502, 'TMDB_AUTH_FAILED', 'TMDB 인증에 실패했습니다. API 토큰과 권한을 확인해 주세요.');
      }
      throw new ApiError(502, 'TMDB_REQUEST_FAILED', 'TMDB 영화 정보를 가져오지 못했습니다.', {
        upstreamStatus: response.status,
        upstreamMessage: payload?.status_message || null,
      });
    }

    return payload;
  }

  return {
    searchMovies: (query, page) => request('/search/movie', {
      query,
      page,
      language: 'ko-KR',
      region: 'KR',
      include_adult: false,
    }),
    getGenres: () => request('/genre/movie/list', { language: 'ko-KR' }),
    getMovie: (id) => request(`/movie/${id}`, { language: 'ko-KR', region: 'KR' }),
    getMovieKeywords: (id) => request(`/movie/${id}/keywords`),
    getMovieWatchProviders: (id) => request(`/movie/${id}/watch/providers`),
    getWatchProviderCatalog: () => request('/watch/providers/movie', { watch_region: 'KR', language: 'ko-KR' }),
    discoverMovies: (params = {}) => request('/discover/movie', {
      language: 'ko-KR',
      region: 'KR',
      include_adult: false,
      ...params,
    }),
    getSimilarMovies: (id, page = 1) => request(`/movie/${id}/similar`, {
      language: 'ko-KR',
      region: 'KR',
      page,
    }),
  };
}

export const tmdbClient = createTmdbClient();
