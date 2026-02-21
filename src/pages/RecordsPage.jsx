import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { fetchComplaints } from '../api/client';

const ADMIN_PASSWORD = 'nyaymitra2024';

export default function RecordsPage() {
    const [authenticated, setAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');

    const handleLogin = (e) => {
        e.preventDefault();
        if (password === ADMIN_PASSWORD) {
            setAuthenticated(true);
            setPasswordError('');
        } else {
            setPasswordError('Incorrect password. Try again.');
        }
    };

    useEffect(() => {
        if (!authenticated) return;

        setLoading(true);
        fetchComplaints()
            .then((data) => {
                setRecords(Array.isArray(data) ? data : []);
            })
            .catch(() => {
                setError('Failed to load records. Please try again.');
            })
            .finally(() => setLoading(false));
    }, [authenticated]);

    const filteredRecords = useMemo(() => {
        if (!search.trim()) return records;
        const q = search.toLowerCase();
        return records.filter(
            (r) =>
                (r.id && String(r.id).toLowerCase().includes(q)) ||
                (r.category && r.category.toLowerCase().includes(q)) ||
                (r.status && r.status.toLowerCase().includes(q))
        );
    }, [records, search]);

    // Password gate
    if (!authenticated) {
        return (
            <div className="password-gate">
                <span style={{ fontSize: '3rem' }}>🔒</span>
                <h2 className="password-gate__title">Admin Access</h2>
                <form onSubmit={handleLogin} style={{ display: 'contents' }}>
                    <input
                        className="password-gate__input"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter admin password"
                        aria-label="Admin password"
                        autoFocus
                    />
                    <button className="password-gate__submit" type="submit">
                        Unlock
                    </button>
                </form>
                {passwordError && <p className="password-gate__error">{passwordError}</p>}
                <Link to="/" style={{ marginTop: '16px', fontSize: '0.8rem' }}>
                    ← Back to Chat
                </Link>
            </div>
        );
    }

    return (
        <div className="records-page">
            <header className="header">
                <h1 className="header__title">📋 Records</h1>
                <p className="header__subtitle">Complaint Management</p>
                <Link to="/" className="header__nav-link" aria-label="Back to chat">
                    ← Chat
                </Link>
            </header>

            <div className="records-page__content">
                <input
                    className="records-page__search"
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by ID, category, or status…"
                    aria-label="Search records"
                />

                {loading && (
                    <div className="records-empty">
                        <div className="loading-dots" style={{ justifyContent: 'center', display: 'flex', gap: '6px' }}>
                            <span className="loading-dots__dot" />
                            <span className="loading-dots__dot" />
                            <span className="loading-dots__dot" />
                        </div>
                        <p style={{ marginTop: '12px', color: 'var(--text-muted)' }}>Loading records…</p>
                    </div>
                )}

                {error && (
                    <div className="records-empty">
                        <p className="records-empty__icon">⚠️</p>
                        <p style={{ color: 'var(--error-red)' }}>{error}</p>
                    </div>
                )}

                {!loading && !error && filteredRecords.length === 0 && (
                    <div className="records-empty">
                        <p className="records-empty__icon">📭</p>
                        <p>No records found.</p>
                    </div>
                )}

                {!loading && !error && filteredRecords.length > 0 && (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Timestamp</th>
                                <th>Category</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRecords.map((record, i) => (
                                <tr key={record.id || i}>
                                    <td>{record.id || '—'}</td>
                                    <td>{record.timestamp ? new Date(record.timestamp).toLocaleString() : '—'}</td>
                                    <td>{record.category || '—'}</td>
                                    <td>
                                        <span
                                            className={`data-table__status data-table__status--${(record.status || '').toLowerCase()
                                                }`}
                                        >
                                            {record.status || '—'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
