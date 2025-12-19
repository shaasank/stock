
import { Link, useLocation } from 'react-router-dom';
import { TrendingUp, Search, CheckCircle } from 'lucide-react';
import '../styles/index.css';

const Navbar = () => {
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="animate-fade-in" style={{
            position: 'sticky',
            top: '0',
            zIndex: 100,
            width: '100%',
            padding: '1rem 0',
            marginBottom: '2rem',
            background: 'rgba(5, 5, 5, 0.8)',
            backdropFilter: 'blur(10px)'
        }}>
            <div className="glass-panel" style={{
                maxWidth: '1280px',
                margin: '0 auto',
                padding: '0.8rem 2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderRadius: 'var(--radius-lg)',
                width: '95%' // Responsive width
            }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{
                        background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                        padding: '8px',
                        borderRadius: '8px',
                        display: 'flex'
                    }}>
                        <TrendingUp color="white" size={24} />
                    </div>
                    <span style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.5px' }} className="text-gradient">
                        StockWise
                    </span>
                </Link>

                <div style={{ display: 'flex', gap: '2rem' }}>
                    <Link
                        to="/"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            color: isActive('/') ? 'var(--text-primary)' : 'var(--text-secondary)',
                            fontWeight: isActive('/') ? 600 : 400,
                            transition: 'color 0.2s'
                        }}
                    >
                        <TrendingUp size={18} />
                        Invest
                    </Link>
                    <Link
                        to="/suggestions"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            color: isActive('/suggestions') ? 'var(--text-primary)' : 'var(--text-secondary)',
                            fontWeight: isActive('/suggestions') ? 600 : 400,
                            transition: 'color 0.2s'
                        }}
                    >
                        <CheckCircle size={18} />
                        Suggestions
                    </Link>
                    <Link
                        to="/research"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            color: isActive('/research') ? 'var(--text-primary)' : 'var(--text-secondary)',
                            fontWeight: isActive('/research') ? 600 : 400,
                            transition: 'color 0.2s'
                        }}
                    >
                        <Search size={18} />
                        Research
                    </Link>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        background: 'rgba(255,255,255,0.05)',
                        padding: '4px 12px',
                        borderRadius: '100px'
                    }}>
                        AI Powered
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
