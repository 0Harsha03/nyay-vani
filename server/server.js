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

// Retell AI Session Management
const { chat, generateLetter } = require('./services/geminiService');
const { detectLanguage, extractRetellComplaint } = require('./utils/retellHelpers');
const supabase = require('./supabaseClient');

const callSessions = new Map();

// ─── API Routes ──────────────────────────────────────────
app.use('/api/intake', intakeRoutes);
app.use('/api/chat', intakeRoutes);           // Alias for frontend compatibility
app.use('/api/generate-document', generateDocumentRoutes);
app.use('/api/complaints', complaintsRoutes);

/**
 * POST /retell-webhook
 * Retell AI Voice Agent integration.
 * Handles transcriptions, maintains call history, and processes complaints.
 */
app.post('/retell-webhook', async (req, res) => {
    try {
        const { transcript, call } = req.body;
        const call_id = call?.call_id;

        if (!call_id) {
            return res.status(400).json({ error: "Missing call_id" });
        }

        // Safety: If transcript is empty or just a greeting
        if (!transcript || transcript.trim().length < 2) {
            return res.json({ response: "Hello! I am Nyay Mitra, your legal assistant. How can I help you today? NyayVaani — Justice for All." });
        }

        // Retrieve or initialize history
        if (!callSessions.has(call_id)) {
            callSessions.set(call_id, []);
        }
        const history = callSessions.get(call_id);

        // Detect language
        const language = detectLanguage(transcript);

        // Call Gemini
        const rawReply = await chat(transcript, language, history);

        // Process reply for complaints
        let { cleanReply, complaintData } = extractRetellComplaint(rawReply);

        if (complaintData) {
            try {
                // Save to Supabase
                const { error: dbError } = await supabase
                    .from('nyay_complaints')
                    .insert({
                        category: complaintData.category || 'other',
                        user_data: complaintData,
                        legal_summary: complaintData.summary || '',
                        status: 'Draft',
                    });

                if (dbError) console.error('[Retell] Supabase error:', dbError.message);

                // Generate Letter
                const letter = await generateLetter(complaintData);

                // Add positive confirmation for voice
                const confirmation = language === 'hi'
                    ? "\nमैंने आपका शिकायत आवेदन तैयार कर दिया है। "
                    : language === 'kn'
                        ? "\nನಾನು ನಿಮ್ಮ ದೂರು ಅರ್ಜಿಯನ್ನು ಸಿದ್ಧಪಡಿಸಿದ್ದೇನೆ. "
                        : "\nI have generated your complaint letter for you. ";

                cleanReply += confirmation;
            } catch (procErr) {
                console.error('[Retell] Processing error:', procErr.message);
            }
        }

        // Update History
        history.push({ role: 'user', content: transcript });
        history.push({ role: 'assistant', content: cleanReply });

        // Keep history manageable for long calls (last 10 turns)
        if (history.length > 20) {
            callSessions.set(call_id, history.slice(-20));
        }

        res.json({ response: cleanReply });

    } catch (err) {
        console.error('[Retell Webhook Error]:', err);
        res.json({
            response: "I'm sorry, I encountered a technical issue. Please try again in a moment. NyayVaani — Justice for All."
        });
    }
});

// ─── 404 Handler ─────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ error: true, message: 'Route not found.' });
});

// ─── Global Error Handler ────────────────────────────────
app.use(errorHandler);

// ─── Start Server ────────────────────────────────────────
app.listen(PORT, "0.0.0.0", () => {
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
