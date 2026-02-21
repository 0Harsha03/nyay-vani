const express = require('express');
const { chat } = require('../services/geminiService');
const { parseComplaint } = require('../services/complaintParser');
const supabase = require('../supabaseClient');

const router = express.Router();

/**
 * POST /api/intake
 * Also aliased as POST /api/chat for frontend compatibility.
 *
 * Legal intake endpoint — accepts user message, gets AI response,
 * extracts structured complaint data if detected, stores in Supabase.
 */
router.post('/', async (req, res, next) => {
    try {
        const { message, language = 'en', history = [] } = req.body;

        // Validate input
        if (!message || typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({ error: true, message: 'Message is required.' });
        }

        const validLangs = ['en', 'hi', 'kn'];
        const lang = validLangs.includes(language) ? language : 'en';

        // Get AI response
        const rawReply = await chat(message.trim(), lang, history);

        // Parse for structured complaint data
        const { cleanReply, complaintData } = parseComplaint(rawReply);

        let complaintDetected = false;

        // If complaint data extracted, store in Supabase
        if (complaintData) {
            complaintDetected = true;

            try {
                const { error: dbError } = await supabase
                    .from('nyay_complaints')
                    .insert({
                        category: complaintData.category || 'other',
                        user_data: complaintData,
                        legal_summary: complaintData.summary || '',
                        status: 'Draft',
                    });

                if (dbError) {
                    console.warn('[intake] Supabase insert warning:', dbError.message);
                }
            } catch (dbErr) {
                // Don't fail the request if DB is down — user still gets their reply
                console.warn('[intake] Database storage failed:', dbErr.message);
            }
        }

        res.json({
            reply: cleanReply,
            complaintDetected,
        });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
