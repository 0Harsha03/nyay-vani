/**
 * Detect language based on Unicode character ranges.
 * Hindi: \u0900-\u097F
 * Kannada: \u0C80-\u0CFF
 */
function detectLanguage(text) {
    if (!text) return 'en';

    const hindiPattern = /[\u0900-\u097F]/;
    const kannadaPattern = /[\u0C80-\u0CFF]/;

    if (kannadaPattern.test(text)) return 'kn';
    if (hindiPattern.test(text)) return 'hi';

    return 'en';
}

/**
 * Extract [SUBMIT_COMPLAINT] block from AI reply.
 */
function extractRetellComplaint(rawReply) {
    // Supporting both [SUBMIT_COMPLAINT] and [COMPLAINT_DATA] to be safe
    const tagRegex = /\[(?:SUBMIT_COMPLAINT|COMPLAINT_DATA)\]\s*([\s\S]*?)\s*\[\/(?:SUBMIT_COMPLAINT|COMPLAINT_DATA)\]/;
    const match = rawReply.match(tagRegex);

    if (!match) {
        return { cleanReply: rawReply.trim(), complaintData: null };
    }

    const cleanReply = rawReply.replace(tagRegex, '').trim();
    let complaintData = null;

    try {
        let jsonStr = match[1].trim();
        // Remove markdown formatting if present
        jsonStr = jsonStr.replace(/^```json?\s*/i, '').replace(/\s*```$/, '');
        complaintData = JSON.parse(jsonStr);
    } catch (err) {
        console.warn('[retellHelpers] JSON Parse failed:', err.message);
    }

    return { cleanReply, complaintData };
}

module.exports = { detectLanguage, extractRetellComplaint };
