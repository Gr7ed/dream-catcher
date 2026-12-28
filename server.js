import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import helmet from 'helmet'
import { initDatabase } from './config/database-init.js';
import dreamsRouter from './routes/dreams.js';
import pool from './config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);


const app = express();

/*
Challenge:
  1. Push this code to GitHub.
  hint.md for git command help.
*/

if (process.env.NODE_ENV === 'production'){
  app.use(helmet());
}

const PORT = process.env.PORT || 3001;
 
// Middleware
app.use(express.json());
app.use(express.static(join(__dirname, 'public')));

// API Routes
app.get('/health', async (req, res) => {
  try{
    await pool.query('SELECT 1'); // Simple query to check database connection
    res.status(200).json({ status: 'ok', database: 'connected', uptime: process.uptime() });
  } catch (error) {
    res.status(503).json({ status: 'error', database: 'disconnected', message: error.message, uptime: process.uptime()});
  }
});
app.use('/api/dreams', dreamsRouter);

// Initialize database then start server
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}).catch(error => {
  console.error('Failed to initialize database:', error);
});
