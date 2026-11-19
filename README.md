# 오늘 뭐 볼까?

영화 추천 웹서비스의 개발 기본 환경입니다. 현재는 React + Vite 프론트엔드와 Node.js + Express 백엔드의 실행 골격만 포함합니다. 영화 추천, TMDB 연동, 저장 기능은 아직 구현하지 않았습니다.

## 요구 환경

- Node.js 20 이상
- npm

## 설치

프로젝트 루트에서 의존성을 설치합니다.

```bash
npm install
npm --prefix frontend install
npm --prefix backend install
```

환경 변수 예시 파일을 복사합니다.

```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

`backend/.env`에서 `PORT`, `CLIENT_ORIGIN`을 필요에 따라 조정할 수 있습니다. `TMDB_API_TOKEN`은 이후 TMDB 연동을 위해 준비된 값이며, 현재는 사용하지 않습니다.

## 실행

프로젝트 루트에서 프론트엔드와 백엔드를 함께 실행합니다.

```bash
npm run dev
```

- 프론트엔드: <http://localhost:5173>
- 백엔드 상태 확인: <http://localhost:3001/api/health>

각 서버를 따로 실행하려면 다음 명령을 사용합니다.

```bash
npm run dev:frontend
npm run dev:backend
```

## 프로덕션 빌드

```bash
npm run build
```

프론트엔드 개발 서버는 `/api` 요청을 백엔드로 프록시합니다. 기본 백엔드 주소는 `http://localhost:3001`이며 `frontend/.env`의 `VITE_API_URL`로 바꿀 수 있습니다. 백엔드 기본 포트는 `3001`입니다.
