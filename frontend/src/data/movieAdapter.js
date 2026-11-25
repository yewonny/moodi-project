export function toMovie(movie) {
  if (!movie) return null;
  const providers = movie.watchProviders?.providers || [];
  return {
    id: String(movie.id), title: movie.title || movie.originalTitle || '제목 정보 없음',
    originalTitle: movie.originalTitle || null, year: movie.year || null,
    genres: (movie.genres || []).map((genre) => typeof genre === 'string' ? genre : genre?.name).filter(Boolean),
    runtime: Number.isFinite(movie.runtime) ? movie.runtime : null,
    rating: Number.isFinite(movie.rating) ? movie.rating : null,
    synopsis: movie.overview || null, poster: movie.posterUrl || null, backdrop: movie.backdropUrl || null,
    platforms: providers.map((provider) => provider.providerName).filter(Boolean),
    watchProviders: movie.watchProviders || null, keywords: movie.keywords || [],
    matchedMoods: movie.matchedMoods || [], moodMatchCount: movie.moodMatchCount ?? null,
    moodMatchTotal: movie.moodMatchTotal ?? null,
  };
}
