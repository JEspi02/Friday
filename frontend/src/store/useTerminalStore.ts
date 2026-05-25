import { create } from 'zustand';

interface TerminalState {
    tier: 'FREE' | 'PREMIUM';
    activeTickers: string[];
    timeframe: string;
    indicators: string[];
    isDrawingTrendline: boolean;
    analysisData: Record<string, any>;
    savedDrawings: Record<string, any[]>;

    setTier: (tier: 'FREE' | 'PREMIUM') => void;
    setTicker: (index: number, symbol: string) => void;
    addTicker: (symbol: string) => void;
    removeTicker: (index: number) => void;
    setTimeframe: (timeframe: string) => void;
    toggleIndicator: (indicator: string) => void;
    setIsDrawingTrendline: (is: boolean) => void;
    setAnalysisData: (ticker: string, data: any) => void;
    setSavedDrawings: (ticker: string, drawings: any[]) => void;
    addSavedDrawing: (ticker: string, drawing: any) => void;

    layout: Layout[];
    setLayout: (layout: Layout[]) => void;
    saveLayout: (layout: Layout[]) => void;

}

import type { Layout as RGL_Layout } from 'react-grid-layout';
type Layout = RGL_Layout & { i: string; w: number; h: number; x: number; y: number; };

export const useTerminalStore = create<TerminalState>()((set) => ({
    tier: 'FREE',
    activeTickers: ['AAPL'],
    timeframe: '1D',
    indicators: [],
    isDrawingTrendline: false,
    analysisData: {},
    savedDrawings: {},

    setTier: (tier) => set({ tier }),

    setTicker: (index, symbol) => set((state) => {
        const newTickers = [...state.activeTickers];
        newTickers[index] = symbol;
        return { activeTickers: newTickers };
    }),

    addTicker: (symbol) => set((state) => {
        // Free tier restricts to 1 chart instance
        if (state.tier === 'FREE') {
            return { activeTickers: [symbol] };
        }
        return { activeTickers: [...state.activeTickers, symbol] };
    }),

    removeTicker: (index) => set((state) => {
        const newTickers = [...state.activeTickers];
        newTickers.splice(index, 1);
        if (newTickers.length === 0) {
            newTickers.push('AAPL'); // Ensure at least one chart
        }
        return { activeTickers: newTickers };
    }),

    setTimeframe: (timeframe) => set({ timeframe }),

    toggleIndicator: (indicator) => set((state) => {
        if (state.indicators.includes(indicator)) {
            return { indicators: state.indicators.filter(i => i !== indicator) };
        }
        return { indicators: [...state.indicators, indicator] };
    }),

    setIsDrawingTrendline: (is) => set({ isDrawingTrendline: is }),

    setAnalysisData: (ticker, data) => set((state) => ({
        analysisData: { ...state.analysisData, [ticker]: data }
    })),

    setSavedDrawings: (ticker, drawings) => set((state) => ({
        savedDrawings: { ...state.savedDrawings, [ticker]: drawings }
    })),

    addSavedDrawing: (ticker, drawing) => set((state) => {
        const current = state.savedDrawings[ticker] || [];
        return {
            savedDrawings: { ...state.savedDrawings, [ticker]: [...current, drawing] }
        };
    }),

    layout: (() => {
        try {
            const saved = localStorage.getItem('dashboard-layout');
            return saved ? JSON.parse(saved) : [
        { i: 'chart', x: 0, y: 0, w: 8, h: 4 },
        { i: 'scout', x: 8, y: 0, w: 4, h: 2 },
        { i: 'movers', x: 8, y: 2, w: 4, h: 1 },
        { i: 'news', x: 8, y: 3, w: 4, h: 1 }
    ];
        } catch {
            return [
        { i: 'chart', x: 0, y: 0, w: 8, h: 4 },
        { i: 'scout', x: 8, y: 0, w: 4, h: 2 },
        { i: 'movers', x: 8, y: 2, w: 4, h: 1 },
        { i: 'news', x: 8, y: 3, w: 4, h: 1 }
    ];
        }
    })(),
    setLayout: (layout) => set({ layout }),
    saveLayout: (layout) => set(() => {
        localStorage.setItem('dashboard-layout', JSON.stringify(layout));
        return { layout };
    }),
}));
