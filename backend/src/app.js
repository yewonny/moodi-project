
import cors from 'cors';
import express from 'express';
import { ApiError } from './lib/errors.js';
import { createMovieRouter } from './routes/movies.js';

export function createApp({ movieService } = {}) {
  const app = express();

  // 허용할 프론트엔드 주소
  const allowedOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5174',
    'https://moodi-movie.vercel.app',
    process.env.CLIENT_ORIGIN,
  ].filter(Boolean);

  // CORS 설정
  app.use(
    cors({
      origin(origin, callback) {
        // 브라우저가 아닌 요청은 허용
        if (!origin) {
          return callback(null, true);
        }

        // 정식 배포 주소 및 로컬 주소 허용
        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }

        // Vercel Preview 배포 주소 허용
        const isVercelPreview =
          /^https:\/\/moodi-[a-z0-9-]+-yewonny\.vercel\.app$/.test(origin);

        if (isVercelPreview) {
          return callback(null, true);
        }

        return callback(
          new Error(`Not allowed by CORS: ${origin}`)
        );
      },
    })
  );

  app.use(express.json());

  // 서버 상태 확인
  app.get('/api/health', (_req, res) => {
    res.json({
      data: {
        status: 'ok',
        service: 'movie-recommendation-api',
      },
      meta: {},
    });
  });

  // 영화 API
  app.use('/api/movies', createMovieRouter(movieService));

  // 존재하지 않는 API 경로 처리
  app.use((_req, _res, next) => {
    next(
      new ApiError(
        404,
        'ROUTE_NOT_FOUND',
        '요청한 API 경로를 찾을 수 없습니다.'
      )
    );
  });

  // 에러 처리
  app.use((error, _req, res, _next) => {
    const status = Number.isInteger(error.status)
      ? error.status
      : 500;

    if (status >= 500 && !(error instanceof ApiError)) {
      console.error(error);
    }

    res.status(status).json({
      error: {
        code: error.code || 'INTERNAL_SERVER_ERROR',
        message:
          status === 500
            ? '서버에서 요청을 처리하지 못했습니다.'
            : error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    });
  });

  return app;
}

export const app = createApp();
