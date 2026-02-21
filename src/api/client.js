const API_BASE = import.meta.env.VITE_API_BASE || '';

/**
 * Send a chat message to the backend.
 * @param {string} message - User's message text
 * @param {'en'|'hi'|'kn'} language - Selected language code
 * @param {Array} history - Previous conversation turns [{role, content}]
 * @returns {Promise<{reply: string, complaintDetected: boolean}>}
 */
export async function sendChatMessage(message, language, history = []) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch(`${API_BASE}/api/intake`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, language, history }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Server error: ${res.status}`);
    }

    return res.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Please try again.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Fetch all complaint records from the backend.
 * @returns {Promise<Array>}
 */
export async function fetchComplaints() {
  const res = await fetch(`${API_BASE}/api/complaints`);

  if (!res.ok) {
    throw new Error(`Server error: ${res.status}`);
  }

  return res.json();
}
