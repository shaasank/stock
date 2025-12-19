
import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowRight, Key, Loader2, Sparkles, AlertTriangle } from 'lucide-react';
import { getSuggestions } from '../services/api';
import '../styles/index.css';

const Home = () => {
    const [apiKey, setApiKey] = useState(localStorage.getItem('openrouter_key') || '');
    const [amount, setAmount] = useState(100000);
    const [years, setYears] = useState(5);
    const [loading, setLoading] = useState(false);
    const [suggestions, setSuggestions] = useState(null);
    const [error, setError] = useState(null);

    const handleSaveKey = (val) => {
        setApiKey(val);
        localStorage.setItem('openrouter_key', val);
    };

    // Projection Data Generation
    const generateData = () => {
        const data = [];
        const r = 0.15; // 15% CAGR target from checklist
        for (let i = 0; i <= years; i++) {
            data.push({
                year: `Year ${i}`,
                value: Math.round(amount * Math.pow(1 + r, i)),
                investment: amount
            });
        }
        return data;
    };

    const chartData = generateData();
    const finalValue = chartData[chartData.length - 1].value;
    const returns = ((finalValue - amount) / amount) * 100;

    const handleGetSuggestions = async () => {
        if (!apiKey) {
            setError("Please enter your OpenRouter API Key first.");
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const result = await getSuggestions(amount, years, apiKey);
            setSuggestions(result.suggestions || result); // Handle varying JSON structures
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container animate-fade-in">

            {/* Header Section */}
            <section style={{ textAlign: 'center', margin: '3rem 0' }}>
                <h1 style={{ fontSize: '3.5rem', fontWeight: 700, lineHeight: 1.1, marginBottom: '1rem' }}>
                    Build Wealth with <br />
                    <span className="text-gradient">Business-First Investing</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
                    Analyze stocks like a pro using the 10-point checklist.
                    Focus on moats, margins, and management.
                </p>

                {!apiKey && (
                    <div className="glass-panel" style={{
                        maxWidth: '500px', margin: '2rem auto', padding: '1.5rem',
                        display: 'flex', gap: '0.5rem', alignItems: 'center'
                    }}>
                        <Key size={20} className="text-accent" />
                        <input
                            type="password"
                            placeholder="Enter OpenRouter API Key to start"
                            className="glass-panel"
                            style={{ flex: 1, padding: '0.8rem', border: 'none', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                            onChange={(e) => handleSaveKey(e.target.value)}
                        />
                    </div>
                )}
            </section>

            {/* Calculator & Chart Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '4rem' }}>

                {/* Controls */}
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Sparkles className="text-accent" size={20} />
                        Investment Goals
                    </h2>

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Investment Amount (₹)</label>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(Number(e.target.value))}
                            style={{ width: '100%', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'white', fontSize: '1.1rem' }}
                        />
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Time Horizon (Years)</label>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <input
                                type="number"
                                min="1"
                                max="50"
                                value={years}
                                onChange={(e) => setYears(Math.max(1, Number(e.target.value)))}
                                style={{
                                    flex: 1,
                                    padding: '1rem',
                                    borderRadius: 'var(--radius-sm)',
                                    border: '1px solid var(--border-color)',
                                    background: 'var(--bg-secondary)',
                                    color: 'white',
                                    fontSize: '1.1rem'
                                }}
                            />
                            <span style={{ color: 'var(--text-secondary)' }}>Years</span>
                        </div>
                        <input
                            type="range"
                            min="1"
                            max="30"
                            value={years}
                            onChange={(e) => setYears(Number(e.target.value))}
                            style={{ width: '100%', marginTop: '1rem', accentColor: 'var(--primary)' }}
                        />
                    </div>

                    <div style={{ padding: '1.5rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Projected Value (15%)</span>
                            <span style={{ fontWeight: 700, color: 'var(--success)' }}>₹{finalValue.toLocaleString()}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Total Return</span>
                            <span style={{ fontWeight: 700 }}>{returns.toFixed(0)}%</span>
                        </div>
                    </div>

                    <button
                        className="hover-scale"
                        onClick={handleGetSuggestions}
                        disabled={loading}
                        style={{
                            width: '100%',
                            padding: '1rem',
                            borderRadius: 'var(--radius-md)',
                            background: 'linear-gradient(to right, var(--primary), var(--secondary))',
                            color: 'white',
                            fontSize: '1.1rem',
                            fontWeight: 600,
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '0.5rem',
                            opacity: loading ? 0.7 : 1
                        }}
                    >
                        {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={20} />}
                        Get AI Stock Suggestions
                    </button>

                    {error && (
                        <div style={{ marginTop: '1rem', color: 'var(--danger)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <AlertTriangle size={16} />
                            {error}
                        </div>
                    )}
                </div>

                {/* Chart */}
                <div className="glass-panel" style={{ padding: '2rem', minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>Compounding Visualization</h3>
                    <div style={{ flex: 1, width: '100%', minHeight: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="valueGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                                <XAxis dataKey="year" stroke="var(--text-secondary)" tick={{ fontSize: 12 }} />
                                <YAxis stroke="var(--text-secondary)" tick={{ fontSize: 12 }} tickFormatter={(val) => `₹${val / 1000}k`} />
                                <Tooltip
                                    contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                                    itemStyle={{ color: 'white' }}
                                />
                                <Area type="monotone" dataKey="value" stroke="var(--primary)" fillOpacity={1} fill="url(#valueGradient)" strokeWidth={3} />
                                <Area type="monotone" dataKey="investment" stroke="var(--text-secondary)" fill="transparent" strokeDasharray="5 5" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', textAlign: 'center', marginTop: '1rem' }}>
                        *Dashed line: Principal. Shaded area: Compounded returns (15% CAGR).
                    </p>
                </div>
            </div>

            {/* Suggestions Results */}
            {suggestions && (
                <div className="animate-fade-in" style={{ marginBottom: '4rem' }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>AI Curated Picks</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                        {suggestions.suggestions?.map((stock, idx) => (
                            <div key={idx} className="glass-panel hover-scale" style={{ padding: '1.5rem', borderTop: '4px solid var(--primary)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                    <h3 style={{ fontSize: '1.4rem' }}>{stock.symbol || stock.name}</h3>
                                    <span style={{
                                        background: 'rgba(16, 185, 129, 0.2)',
                                        color: 'var(--success)',
                                        padding: '4px 8px',
                                        borderRadius: '4px',
                                        fontSize: '0.8rem',
                                        fontWeight: 700
                                    }}>STRONG BUY</span>
                                </div>
                                <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{stock.name}</h4>
                                <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
                                    {stock.reason}
                                </p>
                                <button style={{ color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                    View Full Analysis <ArrowRight size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

        </div>
    );
};

export default Home;
