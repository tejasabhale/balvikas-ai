import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';

const PORT = Number(process.env.PORT) || 4000;

async function startServer() {
  const app = createApp();

  try {
    await connectDB();
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    console.error('Server will still start in degraded mode so /api/health reports setup instructions.');
  }

  const server = app.listen(PORT, () => {
    console.log(`Balvikas AI API running on http://localhost:${PORT}`);
  });
  server.requestTimeout = 180000;
}

startServer();
