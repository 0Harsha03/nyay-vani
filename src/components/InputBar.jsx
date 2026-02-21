import { useState } from 'react';

export default function InputBar({ onSend, disabled }) {
    const [text, setText] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!text.trim() || disabled) return;
        onSend(text.trim());
        setText('');
    };

    return (
        <form className="input-bar" onSubmit={handleSubmit}>
            <input
                className="input-bar__field"
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type your legal question…"
                disabled={disabled}
                aria-label="Type your message"
            />
            <button
                className="input-bar__send"
                type="submit"
                disabled={disabled || !text.trim()}
                aria-label="Send message"
            >
                ➤
            </button>
        </form>
    );
}
