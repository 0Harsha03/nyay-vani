const LANGUAGES = [
    { code: 'en', label: 'EN' },
    { code: 'hi', label: 'हिं' },
    { code: 'kn', label: 'ಕನ' },
];

export default function LanguageToggle({ language, onLanguageChange }) {
    return (
        <div className="language-toggle" role="radiogroup" aria-label="Select language">
            {LANGUAGES.map((lang) => (
                <button
                    key={lang.code}
                    className={`language-toggle__btn ${language === lang.code ? 'language-toggle__btn--active' : ''
                        }`}
                    onClick={() => onLanguageChange(lang.code)}
                    role="radio"
                    aria-checked={language === lang.code}
                    aria-label={`Language: ${lang.code === 'en' ? 'English' : lang.code === 'hi' ? 'Hindi' : 'Kannada'}`}
                >
                    {lang.label}
                </button>
            ))}
        </div>
    );
}
