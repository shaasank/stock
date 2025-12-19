
import React, { useState } from 'react';
import { STOCK_CHECKLIST, MUTUAL_FUND_CHECKLIST, BOND_CHECKLIST, DECISION_LOGIC } from '../data/rules';
import { searchMF, getMFDetails, getHistoricNav, calculateCAGR } from '../services/mfApi';
import { getStockDetails } from '../services/indianApi';
import { Check, X, AlertCircle, Search, RefreshCw, Key } from 'lucide-react';

const SuggestionEngine = () => {
    const [activeTab, setActiveTab] = useState('stock'); // 'stock', 'mutualFund', 'bond'

    return (
        <div className="p-6 max-w-4xl mx-auto text-slate-100">
            <h1 className="text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                Quick Decision Engine
            </h1>

            {/* Tabs */}
            <div className="flex gap-4 mb-8 border-b border-slate-700 pb-2 overflow-x-auto">
                {['stock', 'mutualFund', 'bond'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 font-medium capitalize transition-colors whitespace-nowrap ${activeTab === tab
                                ? 'text-blue-400 border-b-2 border-blue-400'
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                    >
                        {tab.replace(/([A-Z])/g, ' $1').trim()}s
                    </button>
                ))}
            </div>

            <div className="min-h-[400px]">
                {activeTab === 'stock' && <StockAnalyzer />}
                {activeTab === 'mutualFund' && <MFAnalyzer />}
                {activeTab === 'bond' && <BondAnalyzer />}
            </div>
        </div>
    );
};

// --- Sub Components ---

const ChecklistItem = ({ item, status, onToggle }) => {
    return (
        <div
            onClick={onToggle}
            role="button"
            className={`flex items-center justify-between p-4 rounded-lg border mb-3 cursor-pointer transition-all ${status === true ? 'bg-green-900/20 border-green-500/50' :
                    status === false ? 'bg-red-900/20 border-red-500/50' :
                        'bg-slate-800 border-slate-700 hover:border-slate-500'
                }`}
        >
            <div>
                <span className="text-sm text-slate-400 block mb-1">{item.category}</span>
                <span className="font-medium text-lg">{item.text}</span>
            </div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${status === true ? 'bg-green-500 text-white' :
                    status === false ? 'bg-red-500 text-white' :
                        'bg-slate-700 text-slate-400'
                }`}>
                {status === true && <Check size={18} />}
                {status === false && <X size={18} />}
                {status === null && <span className="text-xl">?</span>}
            </div>
        </div>
    );
};

const DecisionResult = ({ score, logic, type }) => {
    let result = "UNKNOWN";
    let color = "text-slate-400";
    let message = "";

    if (type === 'stock') {
        if (score >= logic.buy) { result = "BUY"; color = "text-green-400"; message = "Strong fundamental case."; }
        else if (score < logic.skip) { result = "SKIP"; color = "text-red-400"; message = "Does not meet core criteria."; }
        else { result = "WATCH"; color = "text-yellow-400"; message = "Keep on watchlist."; }
    } else if (type === 'mutualFund') {
        if (score >= logic.good) { result = "GOOD FUND"; color = "text-green-400"; }
        else if (score <= logic.avoid) { result = "AVOID"; color = "text-red-400"; }
        else { result = "ACCEPTABLE"; color = "text-yellow-400"; }
    } else {
        if (score >= logic.strongBuy) { result = "STRONG BUY"; color = "text-green-400"; }
        else if (score < logic.skip) { result = "SKIP"; color = "text-red-400"; }
        else { result = "ACCEPTABLE"; color = "text-yellow-400"; }
    }

    return (
        <div className="mt-8 p-6 bg-slate-900 rounded-xl border border-slate-700 text-center animate-fade-in">
            <div className="text-slate-400 text-sm uppercase tracking-wider mb-2">Verdict</div>
            <div className={`text-4xl font-extrabold mb-2 ${color}`}>{result}</div>
            <div className="text-slate-300">{message}</div>
            <div className="mt-4 text-sm text-slate-500">Score: {score} Yes</div>
        </div>
    );
};

// --- Analyzers ---

const StockAnalyzer = () => {
    const [checklist, setChecklist] = useState({});
    const [loading, setLoading] = useState(false);
    const [symbol, setSymbol] = useState('');
    const [stockData, setStockData] = useState(null);
    const [apiKey, setApiKey] = useState('');
    const [error, setError] = useState(null);

    const handleSearch = async () => {
        if (!symbol) return;
        setLoading(true);
        setError(null);
        setStockData(null);
        try {
            const keyToUse = apiKey || "demo";
            const data = await getStockDetails(symbol, keyToUse);

            if (data) {
                setStockData(data);
            } else {
                setError("No data found. Check symbol or API Key.");
            }
        } catch (e) {
            console.error(e);
            setError("Failed to fetch data.");
        } finally {
            setLoading(false);
        }
    };

    const toggleItem = (id) => {
        setChecklist(prev => ({
            ...prev,
            [id]: prev[id] === true ? false : prev[id] === false ? null : true
        }));
    };

    const score = Object.values(checklist).filter(v => v === true).length;

    return (
        <div>
            <div className="flex flex-col gap-4 mb-6">
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-3.5 text-slate-500" size={18} />
                        <input
                            type="text"
                            placeholder="Enter Stock Symbol (e.g. RELIANCE)"
                            className="w-full bg-slate-800 border-none rounded-lg pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                            value={symbol}
                            onChange={(e) => setSymbol(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={handleSearch}
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition-all disabled:opacity-50"
                    >
                        {loading ? <RefreshCw className="animate-spin" /> : "Analyze"}
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <Key size={16} className="text-slate-500" />
                    <input
                        type="password"
                        placeholder="API Key (Optional / for stock.indianapi.in)"
                        className="flex-1 bg-transparent border-b border-slate-700 py-1 text-sm text-slate-300 focus:border-blue-500 outline-none placeholder:text-slate-600"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                    />
                </div>
                {error && <div className="text-red-400 text-sm flex items-center gap-2"><AlertCircle size={16} /> {error}</div>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <h3 className="text-lg font-semibold mb-4 text-slate-300">Checklist</h3>
                    {STOCK_CHECKLIST.map(item => (
                        <ChecklistItem
                            key={item.id}
                            item={item}
                            status={checklist[item.id] ?? null}
                            onToggle={() => toggleItem(item.id)}
                        />
                    ))}
                </div>
                <div>
                    <DecisionResult score={score} logic={DECISION_LOGIC.stock} type="stock" />
                    {stockData && (
                        <div className="mt-6 p-4 bg-slate-800 rounded-lg border border-slate-700">
                            <h4 className="font-bold text-slate-300 mb-2 border-b border-slate-700 pb-2">Financial Data</h4>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                                {Object.entries(stockData).slice(0, 10).map(([k, v]) => (
                                    (typeof v === 'string' || typeof v === 'number') && (
                                        <div key={k} className="flex flex-col">
                                            <span className="text-slate-500 capitalize">{k.replace(/_/g, ' ')}</span>
                                            <span className="text-slate-200 font-mono">{v}</span>
                                        </div>
                                    )
                                ))}
                            </div>
                            <details className="mt-4">
                                <summary className="text-xs text-blue-400 cursor-pointer">View Raw Data</summary>
                                <pre className="text-xs text-slate-500 overflow-auto max-h-40 mt-2 p-2 bg-black/30 rounded">
                                    {JSON.stringify(stockData, null, 2)}
                                </pre>
                            </details>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const MFAnalyzer = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [selectedFund, setSelectedFund] = useState(null);
    const [fundDetails, setFundDetails] = useState(null);
    const [checklist, setChecklist] = useState({});
    const [loading, setLoading] = useState(false);

    const search = async () => {
        if (!query) return;
        setLoading(true);
        const data = await searchMF(query);
        setResults(data);
        setLoading(false);
    };

    const selectFund = async (fund) => {
        setSelectedFund(fund);
        setLoading(true);
        setChecklist({});
        const details = await getMFDetails(fund.schemeCode);
        setFundDetails(details);
        setResults([]);

        if (details && details.data && details.data.length > 0) {
            const currentNav = parseFloat(details.data[0].nav);
            const nav5Y = getHistoricNav(details.data, 5);

            let cagr = "N/A";
            if (nav5Y) {
                cagr = calculateCAGR(currentNav, nav5Y, 5);
            }

            const isDirect = details.meta?.scheme_name?.toLowerCase().includes('direct') || false;

            setChecklist(prev => ({
                ...prev,
                8: isDirect,
            }));

            details.metrics = { cagr5Y: cagr };
        }
        setLoading(false);
    };

    const toggleItem = (id) => {
        setChecklist(prev => ({
            ...prev,
            [id]: prev[id] === true ? false : prev[id] === false ? null : true
        }));
    };

    const score = Object.values(checklist).filter(v => v === true).length;

    return (
        <div>
            {!selectedFund ? (
                <div className="mb-6">
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-3.5 text-slate-500" size={18} />
                            <input
                                type="text"
                                placeholder="Search Mutual Fund (e.g. Quant Small Cap)"
                                className="w-full bg-slate-800 border-none rounded-lg pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && search()}
                            />
                        </div>
                        <button onClick={search} className="bg-blue-600 px-6 py-3 rounded-lg text-white font-bold">Search</button>
                    </div>
                    {results.length > 0 && (
                        <div className="mt-2 bg-slate-800 rounded-lg max-h-60 overflow-y-auto">
                            {results.map(r => (
                                <div key={r.schemeCode} onClick={() => selectFund(r)} className="p-3 hover:bg-slate-700 cursor-pointer border-b border-slate-700 last:border-0">
                                    {r.schemeName}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <div className="mb-6 flex justify-between items-center bg-slate-800 p-4 rounded-lg">
                    <div>
                        <h3 className="font-bold text-lg">{selectedFund.schemeName}</h3>
                        <p className="text-sm text-slate-400">Scheme Code: {selectedFund.schemeCode}</p>
                    </div>
                    <button onClick={() => setSelectedFund(null)} className="text-blue-400 hover:text-blue-300">Change Fund</button>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    {MUTUAL_FUND_CHECKLIST.map(item => (
                        <ChecklistItem
                            key={item.id}
                            item={item}
                            status={checklist[item.id] ?? null}
                            onToggle={() => toggleItem(item.id)}
                        />
                    ))}
                </div>
                <div>
                    <DecisionResult score={score} logic={DECISION_LOGIC.mutualFund} type="mutualFund" />
                    {fundDetails?.metrics && (
                        <div className="mt-4 p-4 bg-slate-800 rounded-lg border border-slate-700">
                            <h4 className="font-bold text-blue-400 mb-2">Calculated Metrics</h4>
                            <div className="flex justify-between items-center">
                                <span>5-Year CAGR</span>
                                <span className="text-xl font-mono">{fundDetails.metrics.cagr5Y === "N/A" ? "N/A" : `${fundDetails.metrics.cagr5Y}%`}</span>
                            </div>
                            {fundDetails.metrics.cagr5Y === "N/A" && (
                                <p className="text-xs text-orange-400 mt-2">Fund history is less than 5 years.</p>
                            )}
                            <p className="text-xs text-slate-500 mt-2">Compare this with the benchmark manually.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const BondAnalyzer = () => {
    const [checklist, setChecklist] = useState({});

    const toggleItem = (id) => {
        setChecklist(prev => ({
            ...prev,
            [id]: prev[id] === true ? false : prev[id] === false ? null : true
        }));
    };

    const score = Object.values(checklist).filter(v => v === true).length;

    return (
        <div>
            <div className="bg-slate-800 p-4 rounded-lg mb-6 border-l-4 border-yellow-500">
                <h3 className="font-bold text-yellow-500 mb-1">Manual Mode</h3>
                <p className="text-sm text-slate-400">
                    Reliable free bond data is scarce. Please use your broker's data (e.g., GoldenPi, Sensibull) to verify these points.
                </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    {BOND_CHECKLIST.map(item => (
                        <ChecklistItem
                            key={item.id}
                            item={item}
                            status={checklist[item.id] ?? null}
                            onToggle={() => toggleItem(item.id)}
                        />
                    ))}
                </div>
                <div>
                    <DecisionResult score={score} logic={DECISION_LOGIC.bond} type="bond" />
                </div>
            </div>
        </div>
    );
};

export default SuggestionEngine;
