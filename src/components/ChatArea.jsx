import { useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage';

export default function ChatArea({ messages, isLoading }) {
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    return (
        <div className="chat-area" role="log" aria-label="Chat messages" aria-live="polite">
            {messages.map((msg, i) => (
                <ChatMessage key={i} role={msg.role} content={msg.content} />
            ))}

            {isLoading && (
                <div className="loading-indicator" role="status" aria-label="Nyay Mitra is thinking">
                    <div className="loading-dots">
                        <span className="loading-dots__dot" />
                        <span className="loading-dots__dot" />
                        <span className="loading-dots__dot" />
                    </div>
                    <span className="loading-indicator__text">
                        Nyay Mitra is reviewing your issue…
                    </span>
                </div>
            )}

            <div ref={bottomRef} />
        </div>
    );
}
