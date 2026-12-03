import express from 'express';
import cors from 'cors';
import multer from 'multer';
import apiRoutes from './routes/api.js';

export function createApp() {
  const app = express();

  const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
  app.use(
    cors({
      origin: corsOrigin,
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/api', apiRoutes);

  // 404 handler
  app.use((_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  // Centralized error handler (never logs personal health records)
  app.use((err, _req, res, _next) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          error: 'File size exceeds the 10 MB limit. Please upload a smaller image or PDF.',
        });
      }
      return res.status(400).json({ error: err.message });
    }

    const status = err.statusCode || err.status || 500;
    const message = err.message || 'Internal server error';
    if (status >= 500) {
      console.error(`[API Error ${status}]:`, message);
    }
    res.status(status).json({
      error: message,
      code: err.code || undefined,
    });
  });

  return app;
}
