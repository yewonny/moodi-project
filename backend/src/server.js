import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

// Load the application after dotenv so the TMDB client sees backend/.env values.
const { app } = await import('./app.js');

const port = Number(process.env.PORT) || 3001;

app.listen(port, '127.0.0.1', () => {
  console.log(`Backend server listening on http://localhost:${port}`);
});
