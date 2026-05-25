import React, { useState, useEffect } from 'react';
import { useStore } from '../store';

export const Footer: React.FC = () => {
    const { newsData } = useStore();
    const [isPaused, setIsPaused] = useState(false);
    const [tickerItems, setTickerItems] = useState<{ symbol: string; change: number }[]>([]);

    useEffect(() => {
        if (!isPaused && newsData.length > 0) {
            // Extract some tickers from news to simulate a ticker tape
            const extracted = newsData.flatMap(n => n.tickers || []);
            // Simple deduplication
            const unique = Array.from(new Map(extracted.map(item => [item.symbol, item])).values());
            if (unique.length > 0) {
                setTickerItems(unique.slice(0, 10));
            }
        }
    }, [newsData, isPaused]);

    return (
        <footer className="fixed bottom-0 left-0 right-0 h-10 border-t border-theme-border-primary bg-theme-bg-secondary flex items-center justify-between px-4 z-50">
            <div className="flex items-center gap-4 flex-1 overflow-hidden" aria-live={isPaused ? "off" : "polite"}>
                <div className="text-xs font-bold text-theme-text-secondary uppercase tracking-widest border-r border-theme-border-primary pr-4 flex-shrink-0">
                    Live Feed
                </div>
                <div className="flex gap-6 overflow-hidden whitespace-nowrap items-center w-full">
                    {!isPaused && tickerItems.map((item, i) => (
                        <div key={`${item.symbol}-${i}`} className="flex items-center gap-2 text-sm">
                            <span className="font-bold">{item.symbol}</span>
                            <span className={`font-medium ${item.change >= 0 ? 'text-green-600 dark:text-green-500' : 'text-red-600 dark:text-red-500'}`}>
                                {item.change > 0 ? '+' : ''}{item.change}%
                            </span>
                        </div>
                    ))}
                    {!isPaused && tickerItems.length === 0 && (
                        <span className="text-xs text-theme-text-tertiary">Waiting for data...</span>
                    )}
                    {isPaused && (
                        <span className="text-xs text-theme-text-tertiary italic">Data feed paused.</span>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-4 border-l border-theme-border-primary pl-4 flex-shrink-0">
                <button
                    onClick={() => setIsPaused(!isPaused)}
                    className="text-xs font-bold text-theme-text-secondary hover:text-theme-text-primary focus:outline-none focus:ring-2 focus:ring-ai-main rounded px-2 py-1"
                    aria-label={isPaused ? "Resume data feed" : "Pause data feed"}
                    aria-pressed={isPaused}
                >
                    {isPaused ? <i className="fa-solid fa-play"></i> : <i className="fa-solid fa-pause"></i>}
                </button>
                <div className="text-xs text-theme-text-secondary flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" aria-hidden="true"></div>
                    <span aria-label="System status operational">12ms</span>
                </div>
            </div>
        </footer>
    );
};
