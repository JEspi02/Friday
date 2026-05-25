import React from 'react';
import { useChart } from '../hooks/useChart';
import { useStore } from '../store';
import { useTerminalStore } from '../store/useTerminalStore';
import type { Bar } from '../types';

interface ChartProps {
    data: Bar[];
    ticker: string;
}

export const Chart: React.FC<ChartProps> = ({ data, ticker }) => {
    const { theme } = useStore();
    const { analysisData, indicators, tier } = useTerminalStore();

    const tickerAnalysis = analysisData[ticker] || { indicators: {}, fibonacci: {} };

    const chartContainerRef = useChart(
        data,
        theme,
        tier === 'PREMIUM' ? indicators : [],
        tier === 'PREMIUM' ? tickerAnalysis : { indicators: {}, fibonacci: {} },
        ticker
    );

    return (
        <div className="w-full h-full min-h-[300px] bg-transparent overflow-hidden relative" aria-label={`Interactive Stock Chart for ${ticker}`}>
            {/* Visual Canvas */}
            <div ref={chartContainerRef} className="absolute inset-0" aria-hidden="true" />

            {/* Accessible Fallback Data Table for Screen Readers */}
            <div className="sr-only">
                <table summary={`Historical OHLCV data for ${ticker}`}>
                    <caption>{ticker} Stock Data</caption>
                    <thead>
                        <tr>
                            <th scope="col">Date/Time</th>
                            <th scope="col">Open</th>
                            <th scope="col">High</th>
                            <th scope="col">Low</th>
                            <th scope="col">Close</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.slice(-50).map((bar, index) => (
                            <tr key={index}>
                                <td>{new Date(bar.time * 1000).toLocaleString()}</td>
                                <td>{bar.open.toFixed(2)}</td>
                                <td>{bar.high.toFixed(2)}</td>
                                <td>{bar.low.toFixed(2)}</td>
                                <td>{bar.close.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {data.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-theme-bg-primary/50 backdrop-blur-sm z-10" aria-live="polite">
                    <span className="sr-only">Loading chart data for {ticker}...</span>
                    <div className="spinner !border-theme-border-primary !border-t-theme-text-secondary" aria-hidden="true"></div>
                </div>
            )}
        </div>
    );
};
