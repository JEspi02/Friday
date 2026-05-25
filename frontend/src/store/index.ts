import { create } from 'zustand';
import type { NewsArticle } from '../types';

export type Theme = 'light' | 'dark' | 'sepia' | 'high-contrast';

interface AppState {
    portfolio: string[];
    watchlist: string[];
    activeSymbol: string;
    chartTimeframe: string;
    newsData: NewsArticle[];
    theme: Theme;

    setPortfolio: (portfolio: string[]) => void;
    setWatchlist: (watchlist: string[]) => void;
    toggleWatchlist: (symbol: string) => void;
    setActiveSymbol: (symbol: string) => void;
    setChartTimeframe: (timeframe: string) => void;
    setNewsData: (news: NewsArticle[]) => void;
    setTheme: (theme: Theme) => void;
}

export const useStore = create<AppState>()(
    (set) => ({
        portfolio: [],
        watchlist: [],
        activeSymbol: 'AAPL',
        chartTimeframe: '1D',
        newsData: [],
        theme: (localStorage.getItem('theme') as Theme) || 'dark',

        setPortfolio: (portfolio) => set({ portfolio }),
        setWatchlist: (watchlist) => set({ watchlist }),
        toggleWatchlist: (symbol) => set((state) => ({
            watchlist: state.watchlist.includes(symbol)
                ? state.watchlist.filter(t => t !== symbol)
                : [...state.watchlist, symbol]
        })),
        setActiveSymbol: (activeSymbol) => set({ activeSymbol }),
        setChartTimeframe: (chartTimeframe) => set({ chartTimeframe }),
        setNewsData: (newsData) => set({ newsData }),
        setTheme: (theme) => set(() => {
            localStorage.setItem('theme', theme);
            return { theme };
        }),
    })
);
