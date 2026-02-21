import { Link } from 'react-router-dom';

export default function Header() {
    return (
        <header className="header">
            <h1 className="header__title">⚖️ Nyay Mitra</h1>
            <p className="header__subtitle">Your Legal Companion</p>
            <Link to="/records" className="header__nav-link" aria-label="View admin records">
                Records
            </Link>
        </header>
    );
}
