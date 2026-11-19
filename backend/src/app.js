import cors from 'cors';
import express from 'express';
import { ApiError } from './lib/errors.js';
import { createMovieRouter } from './routes/movies.js';

export function createApp({ movieService } = {}) {
  const app = express();

  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ data: { status: 'ok', service: 'movie-recommendation-api' }, meta: {} });
  });

  app.use('/api/movies', createMovieRouter(movieService));

  app.use((_req, _res, next) => {
    next(new ApiError(404, 'ROUTE_NOT_FOUND', '요청한 API 경로를 찾을 수 없습니다.'));
  });

  app.use((error, _req, res, _next) => {
    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status >= 500 && !(error instanceof ApiError)) console.error(error);
    res.status(status).json({
      error: {
        code: error.code || 'INTERNAL_SERVER_ERROR',
        message: status === 500 ? '서버에서 요청을 처리하지 못했습니다.' : error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    });
  });

  return app;
}

export const app = createApp();
