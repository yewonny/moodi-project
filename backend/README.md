# Backend API

Node.js + Express API. TMDB Read Access Token은 `backend/.env`의 `TMDB_ACCESS_TOKEN`에 설정합니다. `.env.example`을 복사해 사용하세요. 인증 토큰은 브라우저로 전달되지 않습니다.

```bash
cp backend/.env.example backend/.env
# backend/.env의 TMDB_ACCESS_TOKEN 입력
npm run dev:backend
```

기본 주소는 `http://localhost:3001`입니다. TMDB 응답을 정규화해 성공 시 `{ data, meta }`, 실패 시 `{ error }` 형식으로 반환합니다. 영화 검색과 상세 정보는 한국어(`ko-KR`), 한국(`KR`) 기준입니다.

## Endpoints

### `GET /api/movies/search?q=기생충&page=1`

`q`는 필수이며 100자 이내, `page`는 1–500 정수입니다. 결과의 각 영화 항목은 `id`, `title`, `originalTitle`, `overview`, `releaseDate`, `year`, `runtime`, `genres`, `rating`, `voteCount`, `posterPath`, `posterUrl`, `backdropPath`, `backdropUrl`, `originalLanguage` 필드를 가집니다. 검색 결과에서 매핑할 수 없는 장르는 `null`로 표시하고 `meta.warnings`에 알립니다.

### `GET /api/movies/:movieId`

상세 정보에 `genres`, `keywords`, `watchProviders`를 포함합니다. OTT 제공 정보는 `watchProviders.region`이 `KR`이며, `flatrate`, `free`, `ads`, `rent`, `buy`, 통합 `providers`, TMDB 링크를 반환합니다. 해당 지역 데이터가 없으면 `providerInfoAvailable: false`, 제공처 배열은 빈 배열로 반환합니다. 키워드나 제공처 요청만 실패한 경우 상세 정보는 반환하고 `meta.warnings`로 알립니다.

제공처 이름은 지원하는 한국 플랫폼을 한국어 표시명으로 정규화하며, TMDB 원본명은 `originalProviderName`에 보존합니다. TMDB의 시청 제공 정보는 JustWatch 데이터이므로 이를 사용하는 UI에서 JustWatch 출처를 표시해야 합니다. 상세 응답의 `meta.attribution`에도 출처 표기 문구를 포함합니다.

## Error shape

```json
{
  "error": {
    "code": "QUERY_REQUIRED",
    "message": "검색어 q를 입력해 주세요."
  }
}
```

토큰 미설정은 `503 TMDB_NOT_CONFIGURED`, 잘못된 요청값은 `400`, 영화 미존재는 `404`, TMDB 시간 초과는 `504`로 반환합니다.
