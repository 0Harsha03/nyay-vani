const express = require('express');
const supabase = require('../supabaseClient');

const router = express.Router();

/**
 * GET /api/complaints
 *
 * Fetch all complaint records, ordered by timestamp descending.
 */
router.get('/', async (req, res, next) => {
    try {
        const { data, error: dbError } = await supabase
            .from('nyay_complaints')
            .select('id, created_at, category, user_data, legal_summary, status')
            .order('created_at', { ascending: false });

        if (dbError) {
            throw new Error(`Database query failed: ${dbError.message}`);
        }

        // Map to front-end friendly format
        const records = (data || []).map((row) => ({
            id: row.id,
            timestamp: row.created_at,
            category: row.category,
            complainant: row.user_data?.complainant_name || '—',
            employer: row.user_data?.employer_name || '—',
            summary: row.legal_summary,
            status: row.status,
        }));

        res.json(records);
    } catch (err) {
        next(err);
    }
});

module.exports = router;
