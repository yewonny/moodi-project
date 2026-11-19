import { ApiError } from '../lib/errors.js';
import { tmdbClient } from '../lib/tmdbClient.js';

const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';
const GENRE_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

const imageUrl = (path, size = 'w500') => path ? `${IMAGE_BASE_URL}/${size}${path}` : null;
const yearFrom = (date) => date && /^\d{4}/.test(date) ? Number(date.slice(0, 4)) : null;
const displayProviderName = (name) => {
  const normalized = (name || '').trim().toLowerCase();
  if (normalized.startsWith('netflix')) return normalized.includes('ads') ? '넷플릭스 (광고형 요금제)' : '넷플릭스';
  if (normalized === 'wavve') return '웨이브';
  if (normalized === 'watcha') return '왓챠';
  if (normalized === 'tving') return '티빙';
  if (normalized.includes('disney')) return '디즈니 플러스';
  if (normalized.includes('coupang')) return '쿠팡플레이';
  if (normalized.startsWith('apple tv')) return '애플티비';
  return name || null;
};

const normalizeMovie = (movie, genreMap = new Map()) => ({
  id: movie.id,
  title: movie.title || movie.name || null,
  originalTitle: movie.original_title || null,
  overview: movie.overview || null,
  releaseDate: movie.release_date || null,
  year: yearFrom(movie.release_date),
  runtime: Number.isFinite(movie.runtime) ? movie.runtime : null,
  genres: (movie.genres || movie.genre_ids || []).map((genre) => typeof genre === 'number'
    ? { id: genre, name: genreMap.get(genre) || null }
    : { id: genre.id, name: genre.name || null }),
  rating: Number.isFinite(movie.vote_average) ? movie.vote_average : null,
  voteCount: Number.isFinite(movie.vote_count) ? movie.vote_count : 0,
  posterPath: movie.poster_path || null,
  posterUrl: imageUrl(movie.poster_path),
  backdropPath: movie.backdrop_path || null,
  backdropUrl: imageUrl(movie.backdrop_path, 'w1280'),
  originalLanguage: movie.original_language || null,
});

const normalizeProvider = (provider) => ({
  providerId: provider.provider_id,
  providerName: displayProviderName(provider.provider_name),
  originalProviderName: provider.provider_name || null,
  logoPath: provider.logo_path || null,
  logoUrl: imageUrl(provider.logo_path, 'w92'),
  displayPriority: Number.isFinite(provider.display_priority) ? provider.display_priority : null,
});

function normalizeAvailability(payload) {
  const country = payload?.results?.KR;
  if (!country) {
    return {
      region: 'KR',
      available: false,
      providerInfoAvailable: false,
      link: null,
      source: 'JustWatch',
      flatrate: [],
      free: [],
      ads: [],
      rent: [],
      buy: [],
      providers: [],
    };
  }

  const categories = ['flatrate', 'free', 'ads', 'rent', 'buy'];
  const availability = Object.fromEntries(categories.map((category) => [
    category,
    (country[category] || []).map(normalizeProvider),
  ]));
  const providers = [...new Map(categories.flatMap((category) => availability[category])
    .map((provider) => [provider.providerId, provider])).values()]
    .sort((a, b) => (a.displayPriority ?? Number.MAX_SAFE_INTEGER) - (b.displayPriority ?? Number.MAX_SAFE_INTEGER));

  return {
    region: 'KR',
    available: providers.length > 0,
    providerInfoAvailable: true,
    link: country.link || null,
    source: 'JustWatch',
    ...availability,
    providers,
  };
}

export function createMovieService(client = tmdbClient) {
  let genreCache = null;

  async function loadGenres() {
    if (genreCache && Date.now() - genreCache.cachedAt < GENRE_CACHE_TTL_MS) return genreCache.map;
    const response = await client.getGenres();
    const map = new Map((response.genres || []).map((genre) => [genre.id, genre.name]));
    genreCache = { cachedAt: Date.now(), map };
    return map;
  }

  async function searchMovies(query, page) {
    const [searchResult, genreResult] = await Promise.allSettled([
      client.searchMovies(query, page),
      loadGenres(),
    ]);
    if (searchResult.status === 'rejected') throw searchResult.reason;

    const warnings = [];
    const genreMap = genreResult.status === 'fulfilled' ? genreResult.value : new Map();
    if (genreResult.status === 'rejected') warnings.push('genre_names_unavailable');
    const response = searchResult.value;
    return {
      data: {
        results: (response.results || []).map((movie) => normalizeMovie(movie, genreMap)),
        page: response.page || page,
        totalPages: response.total_pages || 0,
        totalResults: response.total_results || 0,
      },
      meta: { source: 'tmdb', language: 'ko-KR', region: 'KR', warnings },
    };
  }

  async function getMovieDetails(id) {
    const detail = await client.getMovie(id);
    const [keywordResult, providerResult] = await Promise.allSettled([
      client.getMovieKeywords(id),
      client.getMovieWatchProviders(id),
    ]);
    const warnings = [];
    const keywords = keywordResult.status === 'fulfilled'
      ? (keywordResult.value.keywords || []).map(({ id: keywordId, name }) => ({ id: keywordId, name }))
      : [];
    const availability = providerResult.status === 'fulfilled'
      ? normalizeAvailability(providerResult.value)
      : normalizeAvailability(null);
    if (keywordResult.status === 'rejected') warnings.push('keywords_unavailable');
    if (providerResult.status === 'rejected') warnings.push('watch_providers_unavailable');

    return {
      data: {
        ...normalizeMovie(detail),
        genres: (detail.genres || []).map(({ id: genreId, name }) => ({ id: genreId, name: name || null })),
        tagline: detail.tagline || null,
        status: detail.status || null,
        productionCountries: (detail.production_countries || []).map(({ iso_3166_1, name }) => ({ code: iso_3166_1, name })),
        keywords,
        watchProviders: availability,
      },
      meta: {
        source: 'tmdb',
        language: 'ko-KR',
        region: 'KR',
        warnings,
        ...(availability.available ? { attribution: 'Streaming availability data provided by JustWatch.' } : {}),
      },
    };
  }

  return { searchMovies, getMovieDetails };
}
