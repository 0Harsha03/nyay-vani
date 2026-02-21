const express = require('express');
const supabase = require('../supabaseClient');
const { generateLetter } = require('../services/geminiService');

const router = express.Router();

/**
 * POST /api/generate-document
 *
 * Fetches a complaint from Supabase by ID and generates
 * a formatted, ready-to-file legal complaint letter.
 */
router.post('/', async (req, res, next) => {
    try {
        const { complaintId } = req.body;

        if (!complaintId) {
            return res.status(400).json({ error: true, message: 'complaintId is required.' });
        }

        // Fetch complaint from Supabase
        const { data: complaint, error: dbError } = await supabase
            .from('nyay_complaints')
            .select('*')
            .eq('id', complaintId)
            .single();

        if (dbError || !complaint) {
            return res.status(404).json({
                error: true,
                message: 'Complaint not found.',
            });
        }

        // Generate formal legal letter using AI
        const complaintData = complaint.user_data || {};
        complaintData.category = complaintData.category || complaint.category;

        const document = await generateLetter(complaintData);

        // Update status to 'Document Generated'
        await supabase
            .from('nyay_complaints')
            .update({ status: 'Document Generated' })
            .eq('id', complaintId);

        res.json({ document });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
