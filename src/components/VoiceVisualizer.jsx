export default function VoiceVisualizer({ isActive }) {
    const bars = 7;

    return (
        <div
            className={`voice-visualizer ${isActive ? 'voice-visualizer--active' : 'voice-visualizer--idle'
                }`}
            aria-hidden="true"
        >
            {Array.from({ length: bars }, (_, i) => (
                <div key={i} className="voice-visualizer__bar" />
            ))}
        </div>
    );
}
