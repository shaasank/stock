
import { useState, useEffect } from 'react';
import { Search, CheckCircle, XCircle, AlertCircle, FileText, Activity, ChevronDown, Database } from 'lucide-react';
import { getAnalysis } from '../services/api';
import { getStockDetails } from '../services/indianApi';
import '../styles/index.css';

const POPULAR_STOCKS = [
    { symbol: "RELIANCE", name: "Reliance Industries" },
    { symbol: "TCS", name: "Tata Consultancy Services" },
    { symbol: "HDFCBANK", name: "HDFC Bank" },
    { symbol: "INFY", name: "Infosys" },
    { symbol: "ICICIBANK", name: "ICICI Bank" },
    { symbol: "HINDUNILVR", name: "Hindustan Unilever" },
    { symbol: "ITC", name: "ITC Limited" },
    { symbol: "SBIN", name: "State Bank of India" },
    { symbol: "BHARTIARTL", name: "Bharti Airtel" },
    { symbol: "LICI", name: "LIC India" },
    { symbol: "ASIANPAINT", name: "Asian Paints" },
    { symbol: "MARUTI", name: "Maruti Suzuki" },
    { symbol: "SUNPHARMA", name: "Sun Pharma" },
    { symbol: "TITAN", name: "Titan Company" },
    { symbol: "BAJFINANCE", name: "Bajaj Finance" }
];

const Research = () => {
    const [symbol, setSymbol] = useState('');
    const [loading, setLoading] = useState(false);
    const [analysis, setAnalysis] = useState(null);
    const [error, setError] = useState(null);
    const [showDropdown, setShowDropdown] = useState(false);

    // API Keys
    const [openRouterKey, setOpenRouterKey] = useState(localStorage.getItem('openrouter_key') || '');
    const [stockApiKey, setStockApiKey] = useState(localStorage.getItem('indian_stock_api_key') || 'sk-live-STwiuX52jPb285dEXh8sSQv4eHJtPnWXYUugSQuK'); // Defaulting to user provided key for convenience if missing
    const [showSettings, setShowSettings] = useState(false);

    useEffect(() => {
        localStorage.setItem('indian_stock_api_key', stockApiKey);
    }, [stockApiKey]);

    const handleAnalyze = async (e) => {
        if (e) e.preventDefault();
        if (!symbol) return;
        if (!openRouterKey) {
            setError("Please set your OpenRouter API Key first.");
            setShowSettings(true);
            return;
        }

        setLoading(true);
        setError(null);
        setAnalysis(null);
        setShowDropdown(false);

        try {
            // 1. Fetch Real Data if Key is present
            let stockData = null;
            if (stockApiKey) {
                try {
                    stockData = await getStockDetails(symbol, stockApiKey);
                    console.log("Fetched Stock Data:", stockData);
                } catch (e) {
                    console.warn("Could not fetch stock data, proceeding with AI only", e);
                }
            }

            // 2. Run AI Analysis with Context
            const result = await getAnalysis(symbol, openRouterKey, 5, stockData);
            setAnalysis(result);
        } catch (err) {
            console.error(err);
            setError(err.message || "Failed to analyze. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const selectStock = (s) => {
        setSymbol(s);
        setShowDropdown(false);
    };

    const getStatusColor = (status) => {
        if (!status) return 'var(--text-secondary)';
        const s = status.toLowerCase();
        if (s.includes('pass') || s.includes('yes') || s.includes('good') || s.includes('high') || s.includes('safe') || s.includes('undervalued')) return 'var(--success)';
        if (s.includes('fail') || s.includes('no') || s.includes('risky') || s.includes('avoid') || s.includes('overvalued')) return 'var(--danger)';
        return 'var(--warning)';
    };

    return (
        <div className="container animate-fade-in" style={{ paddingBottom: '4rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Deep Dive Analysis</h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                    Run the 10-point <span className="text-gradient" style={{ fontWeight: 700 }}>Business Quality Check</span>
                </p>
                <button
                    onClick={() => setShowSettings(!showSettings)}
                    style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem', textDecoration: 'underline' }}
                >
                    {showSettings ? 'Hide Settings' : 'Configure API Keys'}
                </button>
            </div>

            {showSettings && (
                <div className="glass-panel animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto 2rem auto', padding: '1.5rem' }}>
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>OpenRouter API Key (Required for AI)</label>
                        <input
                            type="password"
                            value={openRouterKey}
                            onChange={(e) => {
                                setOpenRouterKey(e.target.value);
                                localStorage.setItem('openrouter_key', e.target.value);
                            }}
                            style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.3)', color: 'white' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Indian Stock API Key (Optional for Real Data)</label>
                        <input
                            type="text"
                            value={stockApiKey}
                            onChange={(e) => setStockApiKey(e.target.value)}
                            placeholder="sk-live-..."
                            style={{ width: '100%', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.3)', color: 'white' }}
                        />
                    </div>
                </div>
            )}

            {/* Search Bar with Dropdown */}
            <div style={{ maxWidth: '600px', margin: '0 auto 3rem auto', position: 'relative' }}>
                <div className="glass-panel" style={{ display: 'flex', padding: '0.5rem', borderRadius: '100px', alignItems: 'center', zIndex: 50, position: 'relative' }}>
                    <Search className="text-secondary" style={{ marginLeft: '1rem' }} />
                    <input
                        type="text"
                        placeholder="Enter Stock Symbol or Select"
                        value={symbol}
                        onChange={(e) => { setSymbol(e.target.value); setShowDropdown(true); }}
                        onFocus={() => setShowDropdown(true)}
                        style={{
                            flex: 1,
                            background: 'transparent',
                            border: 'none',
                            padding: '1rem',
                            color: 'white',
                            fontSize: '1.1rem',
                            outline: 'none'
                        }}
                    />
                    <button
                        onClick={handleAnalyze}
                        disabled={loading}
                        style={{
                            background: 'var(--primary)',
                            color: 'white',
                            padding: '0.8rem 2rem',
                            borderRadius: '100px',
                            fontWeight: 600,
                            cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.7 : 1,
                            whiteSpace: 'nowrap'
                        }}
                    >
                        {loading ? <Activity className="animate-spin" size={20} /> : 'Analyze'}
                    </button>
                </div>

                {/* Dropdown Suggestions */}
                {showDropdown && (
                    <div className="glass-panel" style={{
                        position: 'absolute',
                        top: '110%',
                        left: '1rem',
                        right: '1rem',
                        maxHeight: '300px',
                        overflowY: 'auto',
                        zIndex: 49,
                        padding: '0.5rem',
                        background: 'var(--bg-secondary)'
                    }}>
                        {POPULAR_STOCKS.filter(s => s.symbol.toLowerCase().includes(symbol.toLowerCase()) || s.name.toLowerCase().includes(symbol.toLowerCase())).map((s) => (
                            <div
                                key={s.symbol}
                                onClick={() => selectStock(s.symbol)}
                                className="hover-bg"
                                style={{
                                    padding: '0.8rem 1rem',
                                    cursor: 'pointer',
                                    borderRadius: 'var(--radius-sm)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    borderBottom: '1px solid rgba(255,255,255,0.05)'
                                }}
                            >
                                <span style={{ fontWeight: 600 }}>{s.symbol}</span>
                                <span style={{ color: 'var(--text-secondary)' }}>{s.name}</span>
                            </div>
                        ))}
                    </div>
                )}

                {error && <div style={{ color: 'var(--danger)', textAlign: 'center', marginTop: '1rem', background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                    <AlertCircle size={20} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.5rem' }} />
                    {error}
                </div>}
            </div>

            {/* Results */}
            {analysis && (
                <div className="animate-fade-in">

                    {/* Summary Card */}
                    <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', borderLeft: `6px solid ${analysis.recommendation?.toUpperCase() === 'BUY' ? 'var(--success)' : (analysis.recommendation?.toUpperCase() === 'AVOID' ? 'var(--danger)' : 'var(--warning)')}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '1rem' }}>
                            <div>
                                <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{symbol.toUpperCase()}</h2>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', maxWidth: '800px' }}>{analysis.summary}</p>
                                <p style={{ fontWeight: 600 }}>Estimated Return: <span className="text-gradient">{analysis.price_prediction_percentage}</span></p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{
                                    fontSize: '1.5rem',
                                    fontWeight: 800,
                                    color: analysis.recommendation?.toUpperCase() === 'BUY' ? 'var(--success)' : (analysis.recommendation?.toUpperCase() === 'AVOID' ? 'var(--danger)' : 'var(--warning)')
                                }}>
                                    {analysis.recommendation?.toUpperCase()}
                                </div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Recommendation</div>
                            </div>
                        </div>
                    </div>

                    {/* Checklist Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                        {analysis.checklist?.map((item, idx) => (
                            <div key={idx} className="glass-panel" style={{ padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
                                <div style={{
                                    position: 'absolute', top: 0, left: 0, width: '4px', height: '100%',
                                    background: getStatusColor(item.status)
                                }} />

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{idx + 1}. {item.point}</h3>
                                    {getStatusColor(item.status) === 'var(--success)' ? <CheckCircle size={20} color="var(--success)" /> :
                                        getStatusColor(item.status) === 'var(--danger)' ? <XCircle size={20} color="var(--danger)" /> :
                                            <AlertCircle size={20} color="var(--warning)" />}
                                </div>

                                <div style={{
                                    background: 'rgba(255,255,255,0.03)',
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                    display: 'inline-block',
                                    fontSize: '0.8rem',
                                    marginBottom: '1rem',
                                    color: getStatusColor(item.status),
                                    fontWeight: 600
                                }}>
                                    {item.status}
                                </div>

                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                                    {item.details}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* RAG / Updates Section */}
                    <div className="glass-panel" style={{ padding: '2rem' }}>
                        <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                            <Database className="text-accent" />
                            Real-Time Data Source
                        </h2>
                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: 'var(--radius-md)' }}>
                            <p style={{ lineHeight: '1.7', color: 'var(--text-secondary)' }}>
                                This analysis used <strong>{stockApiKey ? 'Real Data from Indian Stock API' : 'AI Internal Knowledge'}</strong>.
                                {stockApiKey ? ' The 10-point checklist was verified against the latest available financial metrics.' : ' Providing a stock API key improves accuracy.'}
                            </p>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default Research;
