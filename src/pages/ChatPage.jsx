import { useState, useCallback } from 'react';
import Header from '../components/Header';
import ChatArea from '../components/ChatArea';
import LanguageToggle from '../components/LanguageToggle';
import VoiceVisualizer from '../components/VoiceVisualizer';
import StatusIndicator from '../components/StatusIndicator';
import MicButton from '../components/MicButton';
import InputBar from '../components/InputBar';
import { useChat } from '../hooks/useChat';
import { useVoice } from '../hooks/useVoice';

export default function ChatPage() {
    const [language, setLanguage] = useState('en');
    const { messages, isLoading, error, sendMessage, clearError } = useChat();
    const { status, startListening, stopListening, speak, isSupported } = useVoice();

    // Derive a combined status for the UI
    const uiStatus = isLoading ? 'thinking' : status;

    const handleSend = useCallback(
        async (text) => {
            const reply = await sendMessage(text, language);
            if (reply) {
                speak(reply, language);
            }
        },
        [sendMessage, speak, language]
    );

    const handleMicClick = useCallback(async () => {
        if (status === 'listening') {
            stopListening();
            return;
        }

        const transcript = await startListening(language);
        if (transcript) {
            handleSend(transcript);
        }
    }, [status, startListening, stopListening, language, handleSend]);

    return (
        <div className="app-container">
            <Header />
            <LanguageToggle language={language} onLanguageChange={setLanguage} />
            <ChatArea messages={messages} isLoading={isLoading} />
            <VoiceVisualizer isActive={uiStatus === 'listening' || uiStatus === 'speaking'} />
            <StatusIndicator status={uiStatus} />
            <MicButton
                isListening={status === 'listening'}
                disabled={isLoading || status === 'speaking'}
                onClick={handleMicClick}
            />
            <InputBar
                onSend={handleSend}
                disabled={isLoading || status === 'listening'}
            />

            <div className="legal-disclaimer" role="contentinfo">
                ⚖️ Nyay Mitra provides informational guidance only. For official legal action, consult authorized authorities.
            </div>

            {error && (
                <div className="error-toast" role="alert" onClick={clearError}>
                    {error}
                </div>
            )}
        </div>
    );
}
