import { isDBConnected } from '../config/db.js';
import { getConfiguredGeminiModel, isGeminiConfigured } from '../services/geminiService.js';

export function getHealth(_req, res) {
  const dbConnected = isDBConnected();
  const geminiConfigured = isGeminiConfigured();

  res.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? 'ok' : 'degraded',
    service: 'Balvikas AI API',
    timestamp: new Date().toISOString(),
    database: {
      connected: dbConnected,
    },
    ai: {
      configured: geminiConfigured,
      model: getConfiguredGeminiModel(),
    },
  });
}
