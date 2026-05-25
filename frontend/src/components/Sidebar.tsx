import React, { useState } from 'react';
import { useStore } from '../store';
import { useMassiveData } from '../hooks/useMassiveData';
import { setWatchlistIDB } from '../lib/idb';

interface SidebarProps {
    onSelect: (sym: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onSelect }) => {
    const { portfolio, watchlist, setWatchlist } = useStore();
    const { saveWatchlist } = useMassiveData();
    const [newTicker, setNewTicker] = useState('');
    const [activeTab, setActiveTab] = useState<'command' | 'automation'>('command');

    const handleAddWatchlist = async (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && newTicker.trim()) {
            const ticker = newTicker.trim().toUpperCase();
            if (!watchlist.includes(ticker)) {
                const updatedWatchlist = [...watchlist, ticker];
                setWatchlist(updatedWatchlist);
                setNewTicker('');

                await saveWatchlist(updatedWatchlist);
                await setWatchlistIDB(updatedWatchlist);
            } else {
                setNewTicker('');
            }
        }
    };

    return (
        <aside className="w-64 h-full border-r border-theme-border-primary bg-theme-bg-secondary flex flex-col pt-4 pb-12 overflow-y-auto">
            {/* Navigation Tabs */}
            <nav className="flex flex-col gap-2 px-4 mb-8" aria-label="Main Navigation">
                <button
                    onClick={() => setActiveTab('command')}
                    className={`text-left px-4 py-2 rounded-lg font-bold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-ai-main ${
                        activeTab === 'command'
                            ? 'bg-ai-main/10 text-ai-main border border-ai-main/20'
                            : 'text-theme-text-secondary hover:bg-theme-bg-tertiary hover:text-theme-text-primary'
                    }`}
                    aria-current={activeTab === 'command' ? 'page' : undefined}
                >
                    <i className="fa-solid fa-chart-line w-6 text-center mr-2" aria-hidden="true"></i>
                    Command Center
                </button>
                <button
                    onClick={() => setActiveTab('automation')}
                    className={`text-left px-4 py-2 rounded-lg font-bold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-ai-main ${
                        activeTab === 'automation'
                            ? 'bg-ai-main/10 text-ai-main border border-ai-main/20'
                            : 'text-theme-text-secondary hover:bg-theme-bg-tertiary hover:text-theme-text-primary'
                    }`}
                    aria-current={activeTab === 'automation' ? 'page' : undefined}
                >
                    <i className="fa-solid fa-robot w-6 text-center mr-2" aria-hidden="true"></i>
                    Automation
                </button>
            </nav>

            {/* Content Context based on Tab */}
            {activeTab === 'command' && (
                <div className="flex flex-col gap-6 px-4">
                    <div>
                        <h3 className="text-xs font-black text-theme-text-tertiary uppercase tracking-widest mb-3">Portfolio</h3>
                        <div className="flex flex-col gap-2">
                            {portfolio.map(sym => (
                                <button
                                    key={sym}
                                    onClick={() => onSelect(sym)}
                                    className="text-left font-bold px-3 py-2 bg-theme-bg-primary rounded-lg border border-theme-border-primary hover:border-theme-border-secondary transition shadow-sm text-theme-text-primary focus:outline-none focus:ring-2 focus:ring-ai-main focus:border-transparent"
                                    aria-label={`Select ${sym} from portfolio`}
                                >
                                    {sym}
                                </button>
                            ))}
                            {portfolio.length === 0 && <p className="text-sm text-theme-text-tertiary px-2">Empty</p>}
                        </div>
                    </div>

                    <div>
                        <h3 className="text-xs font-black text-theme-text-tertiary uppercase tracking-widest mb-3">Watchlist</h3>
                        <div className="mb-3">
                            <input
                                type="text"
                                value={newTicker}
                                onChange={(e) => setNewTicker(e.target.value)}
                                onKeyDown={handleAddWatchlist}
                                placeholder="Add ticker..."
                                className="w-full bg-theme-bg-primary border border-theme-border-primary rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ai-main focus:border-transparent shadow-sm text-theme-text-primary placeholder-theme-text-tertiary transition-all"
                                aria-label="Add new ticker to watchlist"
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            {watchlist.map(sym => (
                                <button
                                    key={sym}
                                    onClick={() => onSelect(sym)}
                                    className="text-left font-bold px-3 py-2 bg-theme-bg-primary rounded-lg border border-theme-border-primary hover:border-theme-border-secondary transition shadow-sm text-theme-text-primary focus:outline-none focus:ring-2 focus:ring-ai-main focus:border-transparent"
                                    aria-label={`Select ${sym} from watchlist`}
                                >
                                    {sym}
                                </button>
                            ))}
                            {watchlist.length === 0 && <p className="text-sm text-theme-text-tertiary px-2">Empty</p>}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'automation' && (
                <div className="px-4 text-sm text-theme-text-secondary">
                    Automation tools coming soon.
                </div>
            )}
        </aside>
    );
};
