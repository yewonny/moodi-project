// In development the same-origin Vite proxy owns API traffic; production may use a configured API origin.
const baseUrl = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const cache = new Map();
const pending = new Map();

async function request(path, options = {}, ttl = 0) {
  const url = `${baseUrl}/api${path}`;
  const key = `${options.method || 'GET'}:${url}:${options.body || ''}`;
  const cached = cache.get(key);
  if (ttl && cached && cached.until > Date.now()) return cached.value;
  if (pending.has(key)) return pending.get(key);
  const operation = fetch(url, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } })
    .then(async (response) => {
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error?.message || '영화 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
      const value = payload.data;
      if (ttl) cache.set(key, { until: Date.now() + ttl, value });
      return value;
    })
    .finally(() => pending.delete(key));
  pending.set(key, operation);
  return operation;
}

export const movieApi = {
  popular: () => request('/movies/popular', {}, 5 * 60 * 1000),
  detail: (id) => request(`/movies/${encodeURIComponent(id)}`, {}, 10 * 60 * 1000),
  similar: (id) => request(`/movies/${encodeURIComponent(id)}/similar`, {}, 5 * 60 * 1000),
  recommend: (criteria) => request('/movies/recommendations', { method: 'POST', body: JSON.stringify(criteria) }),
};
