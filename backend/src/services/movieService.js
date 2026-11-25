import { ApiError } from '../lib/errors.js';
import { tmdbClient } from '../lib/tmdbClient.js';

const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';
const GENRE_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const PROVIDER_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MOOD_GENRES = {
  '웃긴 영화': [35], '감동적인 영화': [18], '가볍게 보기': [35, 16, 10751],
  '깊게 몰입하기': [18, 9648, 53], '설레는 영화': [10749], '짜릿한 영화': [28, 53, 12],
  '현실적인 이야기': [18, 80], '상상력 가득한 이야기': [14, 878, 12, 16],
  '혼자 조용히': [18, 99], '함께 즐겁게': [35, 10751, 16],
};
const PLATFORM_ALIASES = {
  '넷플릭스': ['netflix'], '왓챠': ['watcha'], '티빙': ['tving'], '웨이브': ['wavve'],
  '디즈니 플러스': ['disney'], '쿠팡플레이': ['coupang'], '애플티비': ['apple tv'],
};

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
  let providerCache = null;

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

  async function loadProviders() {
    if (providerCache && Date.now() - providerCache.cachedAt < PROVIDER_CACHE_TTL_MS) return providerCache.providers;
    const result = await client.getWatchProviderCatalog();
    const providers = (result.results || []).map((provider) => ({ id: provider.provider_id, name: provider.provider_name }));
    providerCache = { cachedAt: Date.now(), providers };
    return providers;
  }

  async function hydrateCandidates(candidates, { limit = 3, platforms = [], runtime = 'any', relaxRuntime = false, requireKrAvailability = false, excludeIds = [] } = {}) {
    const requested = new Set(platforms);
    const availableProviders = requested.size ? await loadProviders() : [];
    const providerIds = availableProviders.filter((provider) => [...requested].some((selected) =>
      (PLATFORM_ALIASES[selected] || []).some((alias) => provider.name.toLowerCase().includes(alias))
    )).map((provider) => provider.id);
    const missingPlatforms = [...requested].filter((selected) => !availableProviders.some((provider) =>
      (PLATFORM_ALIASES[selected] || []).some((alias) => provider.name.toLowerCase().includes(alias))
    ));
    if (requested.size && !providerIds.length) return { results: [], missingPlatforms };

    const results = [];
    const seen = new Set(excludeIds.map(Number));
    for (let offset = 0; offset < candidates.length && results.length < limit; offset += 4) {
      const batch = candidates.slice(offset, offset + 4);
      const details = await Promise.allSettled(batch.map((movie) => getMovieDetails(movie.id)));
      for (const result of details) {
        if (result.status !== 'fulfilled') continue;
        const movie = result.value.data;
        if (seen.has(Number(movie.id))) continue;
        if (!relaxRuntime && runtime !== 'any' && movie.runtime) {
          if (runtime === 'under90' && movie.runtime > 90) continue;
          if (runtime === '90to120' && (movie.runtime <= 90 || movie.runtime > 120)) continue;
          if (runtime === 'over120' && movie.runtime <= 120) continue;
        } else if (!relaxRuntime && runtime !== 'any' && !movie.runtime) continue;
        if (requested.size && !movie.watchProviders.providers.some((provider) => providerIds.includes(provider.providerId))) continue;
        if (requireKrAvailability && !movie.watchProviders.available) continue;
        seen.add(Number(movie.id));
        results.push(movie);
        if (results.length >= limit) break;
      }
    }
    return { results, missingPlatforms };
  }

  async function getPopularMovies(limit = 3) {
    const response = await client.discoverMovies({ sort_by: 'popularity.desc', page: 1, 'vote_count.gte': 20 });
    const hydrated = await hydrateCandidates(response.results || [], { limit });
    return { data: { results: hydrated.results }, meta: { source: 'tmdb', region: 'KR', warnings: [] } };
  }

  async function getSimilarMovies(id, limit = 3) {
    const response = await client.getSimilarMovies(id, 1);
    const hydrated = await hydrateCandidates(response.results || [], { limit });
    return { data: { results: hydrated.results }, meta: { source: 'tmdb', region: 'KR', warnings: [] } };
  }

  async function getRecommendations(criteria = {}) {
    const moods = Array.isArray(criteria.moods) ? criteria.moods : [];
    const genreIds = [...new Set(moods.flatMap((mood) => MOOD_GENRES[mood] || []))];
    const runtime = criteria.runtime || 'any';
    const discoverParams = { sort_by: 'popularity.desc', page: 1, 'vote_count.gte': 10 };
    if (genreIds.length) discoverParams.with_genres = genreIds.join('|');
    if (criteria.releaseYear) discoverParams.primary_release_year = Number(criteria.releaseYear);
    const pages = await Promise.all([1, 2, 3].map((page) => client.discoverMovies({ ...discoverParams, page })));
    const pool = pages.flatMap((page) => page.results || []);
    const ranked = pool.map((candidate) => {
      const candidateGenres = new Set(candidate.genre_ids || []);
      const matchedMoods = moods.filter((mood) => (MOOD_GENRES[mood] || []).some((genreId) => candidateGenres.has(genreId)));
      return { candidate, matchedMoods, matchCount: matchedMoods.length };
    });
    const scoreTiers = [...new Set(ranked.map((item) => item.matchCount))].sort((a, b) => b - a);
    let results = [];
    let missingPlatforms = [];
    let bestMoodMatchCount = null;
    for (const score of scoreTiers) {
      const tier = ranked.filter((item) => item.matchCount === score);
      const hydrated = await hydrateCandidates(tier.map((item) => item.candidate), {
        limit: 3,
        platforms: criteria.relaxConditions ? [] : (criteria.platforms || []),
        runtime,
        relaxRuntime: criteria.relaxConditions === true,
        requireKrAvailability: true,
        excludeIds: criteria.excludeIds || [],
      });
      missingPlatforms = hydrated.missingPlatforms;
      if (hydrated.results.length) {
        bestMoodMatchCount = score;
        results = hydrated.results.map((movie) => {
          const matched = tier.find(({ candidate }) => Number(candidate.id) === Number(movie.id));
          return { ...movie, matchedMoods: matched?.matchedMoods || [], moodMatchCount: score, moodMatchTotal: moods.length };
        });
        break;
      }
    }
    let warnings = [];
    if (missingPlatforms.length) warnings.push('selected_platform_unavailable_in_tmdb_catalog');
    if (criteria.relaxConditions) warnings.push('runtime_and_platform_conditions_relaxed');
    if (!criteria.relaxConditions && criteria.relaxRuntime && runtime !== 'any') {
      const relaxed = await hydrateCandidates(pool, { limit: 3, platforms: criteria.platforms || [], runtime, relaxRuntime: true, requireKrAvailability: true, excludeIds: criteria.excludeIds || [] });
      results = relaxed.results;
      warnings.push('runtime_constraint_relaxed');
    }
    const shortage = results.length < 3;
    const shortageReason = !shortage ? null : bestMoodMatchCount === null
      ? 'insufficient_korean_availability'
      : 'fewer_movies_at_best_mood_match';
    return { data: { results, requestedCount: 3, shortage, conditionsRelaxed: criteria.relaxConditions === true, koreanAvailabilityRequired: true, bestMoodMatchCount, shortageReason, missingPlatforms }, meta: { source: 'tmdb', region: 'KR', warnings } };
  }

  return { searchMovies, getMovieDetails, getPopularMovies, getSimilarMovies, getRecommendations };
}
