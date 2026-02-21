const STATUS_CONFIG = {
    listening: { label: 'Listening…', className: 'status-indicator__text--listening' },
    thinking: { label: 'Thinking…', className: 'status-indicator__text--thinking' },
    speaking: { label: 'Speaking…', className: 'status-indicator__text--speaking' },
    idle: { label: 'Ready', className: 'status-indicator__text--idle' },
};

export default function StatusIndicator({ status }) {
    const config = STATUS_CONFIG[status] || STATUS_CONFIG.idle;

    return (
        <div className="status-indicator" aria-live="polite" role="status">
            <span className={`status-indicator__text ${config.className}`}>
                {status !== 'idle' && <span className="status-indicator__pulse" />}
                {config.label}
            </span>
        </div>
    );
}
