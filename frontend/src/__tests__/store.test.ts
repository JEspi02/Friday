import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from '../store';

describe('useStore State Transition', () => {
    beforeEach(() => {
        // Reset the store to default state before each test
        useStore.setState({
            activeTickers: ['AAPL'],
            indicators: [],
            savedDrawings: {},
            analysisData: {}
        });
    });

    it('accurately updates active symbol without dropping unrelated state', () => {
        // Setup initial state with some data
        useStore.setState({
            indicators: ['sma20', 'ema50'],
            savedDrawings: {
                'AAPL': [{ shape_type: 'trendline', points: [] }],
                'TSLA': [{ shape_type: 'trendline', points: [] }]
            },
            analysisData: {
                'AAPL': { someData: true },
                'TSLA': { someData: false }
            }
        });

        const initialState = useStore.getState();
        expect(initialState.activeTickers[0]).toBe('AAPL');

        // Trigger active symbol change
        useStore.getState().setTicker(0, 'TSLA');

        const nextState = useStore.getState();

        // Check if symbol updated
        expect(nextState.activeTickers[0]).toBe('TSLA');

        // Ensure other state is not dropped
        expect(nextState.indicators).toEqual(['sma20', 'ema50']);
        expect(nextState.savedDrawings['AAPL']).toBeDefined();
        expect(nextState.savedDrawings['TSLA']).toBeDefined();
        expect(nextState.analysisData['AAPL']).toBeDefined();
    });
});
