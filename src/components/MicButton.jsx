export default function MicButton({ isListening, disabled, onClick }) {
    const stateClass = isListening
        ? 'mic-button--listening'
        : disabled
            ? 'mic-button--disabled'
            : '';

    return (
        <div className="mic-section">
            <button
                className={`mic-button ${stateClass}`}
                onClick={onClick}
                disabled={disabled}
                aria-label={isListening ? 'Stop listening' : 'Start voice input'}
            >
                <span className="mic-button__icon">
                    {isListening ? '⏹' : '🎤'}
                </span>
            </button>
        </div>
    );
}
