require('dotenv').config();

const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

// Routes
const intakeRoutes = require('./routes/intake');
const generateDocumentRoutes = require('./routes/generateDocument');
const complaintsRoutes = require('./routes/complaints');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ──────────────────────────────────────────
app.use(cors({
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST'],
}));

app.use(express.json({ limit: '1mb' }));

// ─── Health Check ────────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'Nyay Mitra Legal Bridge',
        timestamp: new Date().toISOString(),
    });
});

// ─── API Routes ──────────────────────────────────────────
app.use('/api/intake', intakeRoutes);
app.use('/api/chat', intakeRoutes);           // Alias for frontend compatibility
app.use('/api/generate-document', generateDocumentRoutes);
app.use('/api/complaints', complaintsRoutes);

// ─── 404 Handler ─────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ error: true, message: 'Route not found.' });
});

// ─── Global Error Handler ────────────────────────────────
app.use(errorHandler);

// ─── Start Server ────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`
  ⚖️  Nyay Mitra Backend
  ─────────────────────────
  Port:     ${PORT}
  CORS:     ${process.env.FRONTEND_ORIGIN || 'http://localhost:5173'}
  Gemini:   ${process.env.GEMINI_API_KEY ? '✅ Configured' : '❌ Missing'}
  Supabase: ${process.env.SUPABASE_URL ? '✅ Configured' : '❌ Missing'}
  ─────────────────────────
  Ready to serve justice 🏛️
  `);
});
