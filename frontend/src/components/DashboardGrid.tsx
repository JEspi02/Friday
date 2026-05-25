import React, { useState, useCallback, useEffect } from 'react';
import type { KeyboardEvent } from 'react';
import ResponsiveGridLayout from 'react-grid-layout';
import type { Layout as RGL_Layout } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { useTerminalStore } from '../store/useTerminalStore';

type Layout = RGL_Layout & { i: string; w: number; h: number; x: number; y: number; };

interface DashboardGridProps {
    children: {
        chart: React.ReactNode;
        scout: React.ReactNode;
        movers: React.ReactNode;
        news: React.ReactNode;
    };
}

export const DashboardGrid: React.FC<DashboardGridProps> = ({ children }) => {
    const { layout, saveLayout, setLayout } = useTerminalStore();
    const [isEditMode, setIsEditMode] = useState(false);
    const [focusedWidget, setFocusedWidget] = useState<string | null>(null);

    const onLayoutChange = (currentLayout: RGL_Layout[]) => {
        setLayout(currentLayout as Layout[]);
        saveLayout(currentLayout as Layout[]);
    };

    // --- Keyboard Accessibility for Grid ---
    const handleKeyDown = useCallback((e: KeyboardEvent<HTMLDivElement>, i: string) => {
        if (!isEditMode) return;

        const currentLayout = [...layout];
        const itemIndex = currentLayout.findIndex(item => item.i === i);
        if (itemIndex === -1) return;

        const item = { ...currentLayout[itemIndex] } as Layout;
        let changed = false;

        // Move with Arrow Keys, Resize with Shift + Arrow Keys
        if (e.shiftKey) {
            switch (e.key) {
                case 'ArrowRight': item.w = Math.min(12, item.w + 1); changed = true; break;
                case 'ArrowLeft': item.w = Math.max(1, item.w - 1); changed = true; break;
                case 'ArrowDown': item.h += 1; changed = true; break;
                case 'ArrowUp': item.h = Math.max(1, item.h - 1); changed = true; break;
            }
        } else {
            switch (e.key) {
                case 'ArrowRight': item.x = Math.min(12 - item.w, item.x + 1); changed = true; break;
                case 'ArrowLeft': item.x = Math.max(0, item.x - 1); changed = true; break;
                case 'ArrowDown': item.y += 1; changed = true; break;
                case 'ArrowUp': item.y = Math.max(0, item.y - 1); changed = true; break;
            }
        }

        if (changed) {
            e.preventDefault();
            currentLayout[itemIndex] = item;
            onLayoutChange(currentLayout);
        }
    }, [isEditMode, layout]);

    // Handle global escape to exit edit mode
    useEffect(() => {
        const handleGlobalKeyDown = (e: globalThis.KeyboardEvent) => {
            if (e.key === 'Escape' && isEditMode) {
                setIsEditMode(false);
                setFocusedWidget(null);
            }
        };
        window.addEventListener('keydown', handleGlobalKeyDown);
        return () => window.removeEventListener('keydown', handleGlobalKeyDown);
    }, [isEditMode]);

    return (
        <div className="flex flex-col h-full relative w-full">
            {/* Keyboard Grid Navigation Controls */}
            <div className="flex justify-between items-center mb-2 px-2">
                <h2 className="sr-only">Dashboard Workspace</h2>
                <button
                    onClick={() => setIsEditMode(!isEditMode)}
                    className={`text-xs font-bold px-3 py-1.5 rounded transition focus:outline-none focus:ring-2 focus:ring-ai-main ${
                        isEditMode
                            ? 'bg-ai-main text-white'
                            : 'bg-theme-bg-secondary text-theme-text-secondary hover:bg-theme-bg-tertiary'
                    }`}
                    aria-pressed={isEditMode}
                    aria-label={isEditMode ? "Exit Edit Mode" : "Enter Edit Mode to move and resize widgets"}
                >
                    {isEditMode ? 'Finish Editing' : 'Edit Dashboard'}
                </button>
            </div>

            {isEditMode && (
                <div className="bg-theme-bg-secondary border border-ai-main/50 text-theme-text-secondary text-xs p-2 rounded mb-4 shadow-sm" role="alert">
                    <p><strong>Edit Mode Active:</strong> Tab to a widget. Use <kbd>Arrow Keys</kbd> to move. Use <kbd>Shift + Arrow Keys</kbd> to resize. Press <kbd>Escape</kbd> to exit.</p>
                </div>
            )}

            <div className="flex-1 overflow-auto bg-theme-bg-primary rounded-xl w-full">
                <ResponsiveGridLayout
                    className="layout"
                    layout={layout}
                    cols={12}
                    rowHeight={150}
                    width={1200}
                    // @ts-ignore
                    onLayoutChange={onLayoutChange}
                    isDraggable={isEditMode || !window.matchMedia("(pointer: coarse)").matches}
                    isResizable={isEditMode || !window.matchMedia("(pointer: coarse)").matches}
                    margin={[16, 16]}
                    containerPadding={[0, 0]}
                    draggableHandle=".drag-handle"
                >
                    <div
                        key="chart"
                        tabIndex={isEditMode ? 0 : -1}
                        onKeyDown={(e) => handleKeyDown(e, 'chart')}
                        onFocus={() => setFocusedWidget('chart')}
                        onBlur={() => setFocusedWidget(null)}
                        className={`h-full flex flex-col bg-theme-bg-primary rounded-xl overflow-hidden transition-shadow ${focusedWidget === 'chart' ? 'ring-2 ring-ai-main' : ''} ${isEditMode ? 'ring-1 ring-theme-border-primary' : ''}`}
                    >
                        {isEditMode && <div className="drag-handle h-6 bg-theme-bg-tertiary border-b border-theme-border-primary cursor-move flex items-center justify-center text-xs text-theme-text-secondary"><i className="fa-solid fa-grip-lines"></i></div>}
                        <div className="flex-1 overflow-hidden">{children.chart}</div>
                    </div>

                    <div
                        key="scout"
                        tabIndex={isEditMode ? 0 : -1}
                        onKeyDown={(e) => handleKeyDown(e, 'scout')}
                        onFocus={() => setFocusedWidget('scout')}
                        onBlur={() => setFocusedWidget(null)}
                        className={`h-full flex flex-col bg-theme-bg-primary rounded-xl overflow-hidden transition-shadow ${focusedWidget === 'scout' ? 'ring-2 ring-ai-main' : ''} ${isEditMode ? 'ring-1 ring-theme-border-primary' : ''}`}
                    >
                        {isEditMode && <div className="drag-handle h-6 bg-theme-bg-tertiary border-b border-theme-border-primary cursor-move flex items-center justify-center text-xs text-theme-text-secondary"><i className="fa-solid fa-grip-lines"></i></div>}
                        <div className="flex-1 overflow-hidden">{children.scout}</div>
                    </div>

                    <div
                        key="movers"
                        tabIndex={isEditMode ? 0 : -1}
                        onKeyDown={(e) => handleKeyDown(e, 'movers')}
                        onFocus={() => setFocusedWidget('movers')}
                        onBlur={() => setFocusedWidget(null)}
                        className={`h-full flex flex-col bg-theme-bg-primary rounded-xl overflow-hidden transition-shadow ${focusedWidget === 'movers' ? 'ring-2 ring-ai-main' : ''} ${isEditMode ? 'ring-1 ring-theme-border-primary' : ''}`}
                    >
                        {isEditMode && <div className="drag-handle h-6 bg-theme-bg-tertiary border-b border-theme-border-primary cursor-move flex items-center justify-center text-xs text-theme-text-secondary"><i className="fa-solid fa-grip-lines"></i></div>}
                        <div className="flex-1 overflow-hidden">{children.movers}</div>
                    </div>

                    <div
                        key="news"
                        tabIndex={isEditMode ? 0 : -1}
                        onKeyDown={(e) => handleKeyDown(e, 'news')}
                        onFocus={() => setFocusedWidget('news')}
                        onBlur={() => setFocusedWidget(null)}
                        className={`h-full flex flex-col bg-theme-bg-primary rounded-xl overflow-hidden transition-shadow ${focusedWidget === 'news' ? 'ring-2 ring-ai-main' : ''} ${isEditMode ? 'ring-1 ring-theme-border-primary' : ''}`}
                    >
                        {isEditMode && <div className="drag-handle h-6 bg-theme-bg-tertiary border-b border-theme-border-primary cursor-move flex items-center justify-center text-xs text-theme-text-secondary"><i className="fa-solid fa-grip-lines"></i></div>}
                        <div className="flex-1 overflow-hidden">{children.news}</div>
                    </div>
                </ResponsiveGridLayout>
            </div>
        </div>
    );
};
