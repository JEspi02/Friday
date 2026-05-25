import React from 'react';
import { useStore } from '../store';
import { useTerminalStore } from '../store/useTerminalStore';

interface TopBarProps {
    onOpenSettings: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenSettings }) => {
    const { theme, setTheme } = useStore();
    const { activeTickers, setTicker, timeframe, setTimeframe, tier, setTier } = useTerminalStore();

    const activeSymbol = activeTickers[0] || 'AAPL';
    const setActiveSymbol = (symbol: string) => setTicker(0, symbol);

    const handleTimeframeChange = (tf: string) => {
        if (tier === 'FREE' && ['1m', '5m', '15m'].includes(tf)) {
            // Usually we show an upgrade modal here, for now just skip if free or open settings
            // This logic can be refined later if needed to show a global modal
            return;
        }
        setTimeframe(tf);
    };

    return (
        <header className="flex justify-between items-center p-4 border-b border-theme-border-primary bg-theme-bg-secondary mb-4 w-full">
            <div className="flex items-center gap-4">
                <h1 className="text-2xl font-black tracking-tighter">FRIDAY<span className="text-ai-main">.</span></h1>

                <div className="flex gap-2 items-center ml-8">
                    <input
                        type="text"
                        value={activeSymbol}
                        onChange={e => setActiveSymbol(e.target.value.toUpperCase())}
                        className="px-3 py-1 rounded border border-theme-border-primary bg-theme-bg-primary font-bold uppercase w-24 text-center text-theme-text-primary focus:outline-none focus:ring-2 focus:ring-ai-main focus:border-transparent transition-all"
                        aria-label="Stock Ticker Symbol"
                    />
                    <div className="flex bg-theme-bg-tertiary rounded overflow-hidden border border-theme-border-primary">
                        {['1m', '15m', '1h', '1D', '1W'].map(tf => (
                            <button
                                key={tf}
                                onClick={() => handleTimeframeChange(tf)}
                                className={`px-3 py-1 text-sm font-semibold transition-colors ${
                                    timeframe === tf
                                    ? 'bg-ai-main text-white'
                                    : 'text-theme-text-secondary hover:text-theme-text-primary hover:bg-theme-bg-secondary'
                                }`}
                                aria-label={`Select timeframe ${tf}`}
                                aria-pressed={timeframe === tf}
                            >
                                {tf}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex gap-4 items-center">
                <div className="flex items-center gap-2">
                    <label htmlFor="dev-toggle" className="text-xs font-bold text-theme-text-secondary uppercase tracking-wider">
                        {tier}
                    </label>
                    <button
                        id="dev-toggle"
                        onClick={() => setTier(tier === 'FREE' ? 'PREMIUM' : 'FREE')}
                        className={`w-10 h-5 rounded-full relative transition-colors ${
                            tier === 'PREMIUM' ? 'bg-ai-main' : 'bg-theme-border-secondary'
                        }`}
                        aria-label="Toggle Free/Premium Dev Mode"
                        role="switch"
                        aria-checked={tier === 'PREMIUM'}
                    >
                        <div className={`absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full transition-transform ${
                            tier === 'PREMIUM' ? 'translate-x-5' : ''
                        }`} />
                    </button>
                </div>

                <select
                    value={theme}
                    onChange={e => setTheme(e.target.value as any)}
                    className="px-2 py-1 rounded border border-theme-border-primary bg-theme-bg-primary font-bold text-theme-text-primary focus:outline-none focus:ring-2 focus:ring-ai-main focus:border-transparent transition-all"
                    aria-label="Select Theme"
                >
                    <option value="dark">Dark Mode</option>
                    <option value="light">Light Mode</option>
                    <option value="high-contrast">High Contrast</option>
                    <option value="sepia">Sepia Mode</option>
                </select>

                <button
                    onClick={onOpenSettings}
                    className="bg-theme-bg-primary text-theme-text-primary border border-theme-border-primary px-3 py-1 rounded hover:bg-theme-bg-tertiary transition flex items-center justify-center"
                    aria-label="Open Settings"
                >
                    <i className="fa-solid fa-gear" aria-hidden="true"></i>
                </button>
            </div>
        </header>
    );
};
