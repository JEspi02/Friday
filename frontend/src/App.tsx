import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useStore } from './store';
import { useMassiveData } from './hooks/useMassiveData';
import { ChartTerminal } from './components/ChartTerminal';
import { NewsFeed } from './components/NewsFeed';
import { ScoutReport } from './components/ScoutReport';
import { Sidebar } from './components/Sidebar';
import { Movers } from './components/Movers';
import { SettingsModal } from './components/SettingsModal';
import { TopBar } from './components/TopBar';
import { Footer } from './components/Footer';
import { DashboardGrid } from './components/DashboardGrid';

import { getAISettings, setAISettings } from './lib/idb';
import type { AISettings } from './api/ai';
import { useTerminalStore } from './store/useTerminalStore';

const App: React.FC = () => {
    const { newsData, theme, setPortfolio, setWatchlist } = useStore();
    const { fetchPortfolio, fetchWatchlist } = useMassiveData();

    // Wire activeSymbol logic
    const activeSymbol = useTerminalStore(state => state.activeTickers[0]);
    const setActiveSymbol = (symbol: string) => useTerminalStore.getState().setTicker(0, symbol);

    const [settingsOpen, setSettingsOpen] = useState(false);
    const [aiSettings, setAiSettings] = useState<AISettings>({ provider: 'gemini' });

    // 1. Initial Load for AI Settings
    useEffect(() => {
        getAISettings().then(s => {
            if (s) setAiSettings(s);
        });
    }, []);

    const handleSaveSettings = async (settings: AISettings) => {
        setAiSettings(settings);
        await setAISettings(settings);
        setSettingsOpen(false);
    };

    // 2. Main Initialization: Login + Data Fetching + Sockets
    useEffect(() => {
        const initApp = async () => {
            // --- LOGIN LOGIC ---
            try {
                // Check if we already have a token to avoid unnecessary logins
                if (!localStorage.getItem('token')) {
                    const response = await fetch('/api/auth/login', { method: 'POST' });
                    const data = await response.json();
                    localStorage.setItem('token', data.access_token);
                    console.log("✅ Token saved to localStorage");
                }
            } catch (error) {
                console.error("Login failed:", error);
            }

            // --- DATA FETCHING ---
            fetchPortfolio().then(p => { if (p && p.length) setPortfolio(p); });
            fetchWatchlist().then(w => { if (w && w.length) setWatchlist(w); });
        };

        initApp();

        // --- SOCKET SETUP ---
        const socket = io();
        socket.on('news-update', (articles) => {
            if (articles && articles.length > 0) {
                useStore.setState((state) => {
                    const combined = [...articles, ...state.newsData];
                    const unique = Array.from(new Map(combined.map(item => [item.url, item])).values());
                    return { newsData: unique.slice(0, 100) };
                });
            }
        });

        return () => {
            socket.disconnect();
        };
    }, [fetchPortfolio, fetchWatchlist, setPortfolio, setWatchlist]);

    return (
        <div className="min-h-screen bg-theme-bg-primary text-theme-text-primary font-sans transition-colors flex flex-col h-screen overflow-hidden" data-theme={theme}>
            {/* Skip to Content for Keyboard Accessibility */}
            <a href="#main-dashboard" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-ai-main text-white px-4 py-2 z-[1000] rounded font-bold">
                Skip to Dashboard
            </a>

            <TopBar onOpenSettings={() => setSettingsOpen(true)} />

            <div className="flex flex-1 overflow-hidden pb-10">
                <Sidebar onSelect={setActiveSymbol} />

                {/* Temporary flex layout until Grid is implemented */}
                <main id="main-dashboard" className="flex-1 overflow-hidden p-4" tabIndex={-1}>
                    <DashboardGrid>
                        {{
                            chart: <ChartTerminal />,
                            scout: <ScoutReport query={activeSymbol} settings={aiSettings} />,
                            movers: <Movers onSelect={setActiveSymbol} />,
                            news: <NewsFeed articles={newsData} />
                        }}
                    </DashboardGrid>
                </main>
            </div>

            <Footer />

            <SettingsModal
                isOpen={settingsOpen}
                onClose={() => setSettingsOpen(false)}
                onSave={handleSaveSettings}
                initialSettings={aiSettings}
            />
        </div>
    );
};

export default App;
