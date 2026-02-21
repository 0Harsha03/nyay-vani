import { useState, useCallback, useRef, useEffect } from 'react';
import { sendChatMessage } from '../api/client';

const STORAGE_KEY = 'nyay_messages';

const INITIAL_MESSAGE = {
    role: 'assistant',
    content:
        'Namaste! I am Nyay Mitra, your legal companion. Tell me about your workplace issue and I will help you understand your rights.',
};

function loadMessages() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
    } catch {
        // corrupted data — start fresh
    }
    return [INITIAL_MESSAGE];
}

export function useChat() {
    const [messages, setMessages] = useState(loadMessages);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const processingRef = useRef(false);

    // Persist messages to localStorage on every change
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
        } catch {
            // storage full — silently ignore
        }
    }, [messages]);

    const sendMessage = useCallback(
        async (text, language = 'en') => {
            const trimmed = text.trim();
            if (!trimmed || processingRef.current) return null;

            processingRef.current = true;
            setError(null);

            const userMsg = { role: 'user', content: trimmed };

            // Capture current messages for history before adding the new one
            let currentMessages;
            setMessages((prev) => {
                currentMessages = prev;
                return [...prev, userMsg];
            });
            setIsLoading(true);

            try {
                // Send conversation history (skip initial greeting for cleaner context)
                const history = (currentMessages || []).slice(1);
                const data = await sendChatMessage(trimmed, language, history);
                const assistantMsg = { role: 'assistant', content: data.reply };
                setMessages((prev) => [...prev, assistantMsg]);
                return data.reply;
            } catch (err) {
                const errorText = 'I am facing a network issue. Please try again.';
                setError(errorText);
                setTimeout(() => setError(null), 4000);
                return null;
            } finally {
                setIsLoading(false);
                processingRef.current = false;
            }
        },
        []
    );

    const clearError = useCallback(() => setError(null), []);

    return { messages, isLoading, error, sendMessage, clearError };
}
