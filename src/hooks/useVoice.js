import { useState, useCallback, useRef, useEffect } from 'react';

const LANG_MAP = {
    en: 'en-IN',
    hi: 'hi-IN',
    kn: 'kn-IN',
};

/**
 * @typedef {'idle'|'listening'|'speaking'} VoiceStatus
 */

export function useVoice() {
    const [status, setStatus] = useState('idle');
    const recognitionRef = useRef(null);
    const synthRef = useRef(window.speechSynthesis);
    const isMountedRef = useRef(true);

    useEffect(() => {
        return () => {
            isMountedRef.current = false;
            stopListening();
            stopSpeaking();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const isSupported = useCallback(() => {
        return !!(
            window.SpeechRecognition || window.webkitSpeechRecognition
        );
    }, []);

    const startListening = useCallback(
        (language = 'en') => {
            if (!isSupported()) return;

            // Stop any ongoing speech
            stopSpeaking();

            const SpeechRecognition =
                window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognition = new SpeechRecognition();
            recognition.lang = LANG_MAP[language] || 'en-IN';
            recognition.interimResults = false;
            recognition.maxAlternatives = 1;
            recognition.continuous = false;

            recognitionRef.current = recognition;

            return new Promise((resolve) => {
                recognition.onresult = (event) => {
                    const transcript = event.results[0][0].transcript;
                    if (isMountedRef.current) setStatus('idle');
                    resolve(transcript);
                };

                recognition.onerror = () => {
                    if (isMountedRef.current) setStatus('idle');
                    resolve(null);
                };

                recognition.onend = () => {
                    if (isMountedRef.current && status === 'listening') {
                        setStatus('idle');
                    }
                };

                if (isMountedRef.current) setStatus('listening');
                recognition.start();
            });
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [isSupported]
    );

    const stopListening = useCallback(() => {
        if (recognitionRef.current) {
            try {
                recognitionRef.current.abort();
            } catch {
                // ignore
            }
            recognitionRef.current = null;
        }
        if (isMountedRef.current) setStatus('idle');
    }, []);

    const speak = useCallback((text, language = 'en') => {
        if (!text || !synthRef.current) return;

        // Cancel any ongoing speech
        synthRef.current.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = LANG_MAP[language] || 'en-IN';
        utterance.rate = 0.9;
        utterance.pitch = 1;

        utterance.onstart = () => {
            if (isMountedRef.current) setStatus('speaking');
        };

        utterance.onend = () => {
            if (isMountedRef.current) setStatus('idle');
        };

        utterance.onerror = () => {
            if (isMountedRef.current) setStatus('idle');
        };

        synthRef.current.speak(utterance);
    }, []);

    const stopSpeaking = useCallback(() => {
        if (synthRef.current) {
            synthRef.current.cancel();
        }
        if (isMountedRef.current) setStatus('idle');
    }, []);

    return {
        status,
        startListening,
        stopListening,
        speak,
        stopSpeaking,
        isSupported: isSupported(),
    };
}
