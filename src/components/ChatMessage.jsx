export default function ChatMessage({ role, content }) {
    const isUser = role === 'user';

    return (
        <div
            className={`chat-message chat-message--${role}`}
            role="log"
            aria-label={isUser ? 'Your message' : 'Nyay Mitra response'}
        >
            <div className="chat-message__bubble">{content}</div>
        </div>
    );
}
