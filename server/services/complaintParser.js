/**
 * Parse Gemini response for structured complaint data tags.
 *
 * Looks for [COMPLAINT_DATA]...[/COMPLAINT_DATA] in the AI response.
 * Returns { cleanReply, complaintData } where complaintData is null
 * if no tag was found, or the parsed JSON object if found.
 */
function parseComplaint(rawReply) {
    const tagRegex = /\[COMPLAINT_DATA\]\s*([\s\S]*?)\s*\[\/COMPLAINT_DATA\]/;
    const match = rawReply.match(tagRegex);

    if (!match) {
        return { cleanReply: rawReply.trim(), complaintData: null };
    }

    // Remove the tag from the reply shown to user
    const cleanReply = rawReply.replace(tagRegex, '').trim();

    let complaintData = null;
    try {
        // Clean potential markdown code fences from Gemini output
        let jsonStr = match[1].trim();
        jsonStr = jsonStr.replace(/^```json?\s*/i, '').replace(/\s*```$/, '');
        complaintData = JSON.parse(jsonStr);
    } catch (err) {
        console.warn('[complaintParser] Failed to parse complaint JSON:', err.message);
        console.warn('[complaintParser] Raw content:', match[1]);
    }

    return { cleanReply, complaintData };
}

module.exports = { parseComplaint };
