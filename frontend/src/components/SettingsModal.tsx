import React, { useState } from 'react';
import type { AISettings } from '../api/ai';
import { useStore } from '../store';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (settings: AISettings) => void;
    initialSettings: AISettings;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onSave, initialSettings }) => {
    const [settings, setSettings] = useState<AISettings>(initialSettings);
    const [activeTab, setActiveTab] = useState<'ai' | 'accessibility'>('accessibility');
    const { theme, setTheme } = useStore();

    if (!isOpen) return null;

    const handleSave = () => {
        onSave(settings);
    };

    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="settings-title">
            <div className="bg-theme-bg-primary rounded-xl border border-theme-border-primary w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="p-4 border-b border-theme-border-primary flex justify-between items-center bg-theme-bg-secondary">
                    <h2 id="settings-title" className="text-xl font-black text-theme-text-primary flex items-center gap-2">
                        <i className="fa-solid fa-sliders text-ai-main" aria-hidden="true"></i> Settings
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-theme-text-secondary hover:text-red-500 transition focus:outline-none focus:ring-2 focus:ring-red-500 rounded p-1"
                        aria-label="Close Settings"
                    >
                        <i className="fa-solid fa-times text-xl" aria-hidden="true"></i>
                    </button>
                </div>

                <div className="flex flex-1 overflow-hidden">
                    {/* Tabs sidebar */}
                    <div className="w-48 border-r border-theme-border-primary bg-theme-bg-secondary flex flex-col py-2" role="tablist" aria-orientation="vertical">
                        <button
                            role="tab"
                            aria-selected={activeTab === 'accessibility'}
                            onClick={() => setActiveTab('accessibility')}
                            className={`text-left px-4 py-3 font-bold text-sm transition-colors focus:outline-none focus:bg-theme-bg-tertiary ${
                                activeTab === 'accessibility' ? 'bg-theme-bg-tertiary text-theme-text-primary border-l-4 border-ai-main' : 'text-theme-text-secondary border-l-4 border-transparent hover:bg-theme-bg-tertiary hover:text-theme-text-primary'
                            }`}
                        >
                            Accessibility
                        </button>
                        <button
                            role="tab"
                            aria-selected={activeTab === 'ai'}
                            onClick={() => setActiveTab('ai')}
                            className={`text-left px-4 py-3 font-bold text-sm transition-colors focus:outline-none focus:bg-theme-bg-tertiary ${
                                activeTab === 'ai' ? 'bg-theme-bg-tertiary text-theme-text-primary border-l-4 border-ai-main' : 'text-theme-text-secondary border-l-4 border-transparent hover:bg-theme-bg-tertiary hover:text-theme-text-primary'
                            }`}
                        >
                            AI Engine
                        </button>
                    </div>

                    {/* Content area */}
                    <div className="flex-1 p-6 overflow-y-auto bg-theme-bg-primary">
                        {activeTab === 'accessibility' && (
                            <div role="tabpanel" aria-labelledby="accessibility-tab">
                                <h3 className="text-lg font-bold mb-4 border-b border-theme-border-primary pb-2 text-theme-text-primary">Theme & Appearance</h3>

                                <div className="space-y-4">
                                    <div>
                                        <label htmlFor="theme-select" className="block text-sm font-bold text-theme-text-secondary mb-2">Color Theme</label>
                                        <select
                                            id="theme-select"
                                            value={theme}
                                            onChange={(e) => setTheme(e.target.value as any)}
                                            className="w-full bg-theme-bg-secondary border border-theme-border-primary rounded px-3 py-2 text-theme-text-primary focus:outline-none focus:ring-2 focus:ring-ai-main focus:border-transparent"
                                        >
                                            <option value="dark">Dark Mode</option>
                                            <option value="light">Light Mode</option>
                                            <option value="high-contrast">High Contrast (WCAG AAA)</option>
                                            <option value="sepia">Sepia Mode</option>
                                        </select>
                                        <p className="mt-2 text-xs text-theme-text-tertiary">High Contrast mode ensures a minimum 7:1 contrast ratio across all UI elements.</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'ai' && (
                            <div role="tabpanel" aria-labelledby="ai-tab">
                                <h3 className="text-lg font-bold mb-4 border-b border-theme-border-primary pb-2 text-theme-text-primary">Scout AI Configuration</h3>

                                <div className="space-y-4">
                                    <div>
                                        <label htmlFor="provider" className="block text-sm font-bold text-theme-text-secondary mb-2">Provider</label>
                                        <select
                                            id="provider"
                                            value={settings.provider}
                                            onChange={(e) => setSettings({ ...settings, provider: e.target.value as 'gemini' | 'lm-studio' })}
                                            className="w-full bg-theme-bg-secondary border border-theme-border-primary rounded px-3 py-2 text-theme-text-primary focus:outline-none focus:ring-2 focus:ring-ai-main focus:border-transparent"
                                        >
                                            <option value="gemini">Google Gemini Cloud (Recommended)</option>
                                            <option value="lm-studio">Local LM Studio (llama.cpp)</option>
                                        </select>
                                    </div>

                                    {settings.provider === 'lm-studio' && (
                                        <div>
                                            <label htmlFor="url" className="block text-sm font-bold text-theme-text-secondary mb-2">LM Studio API URL</label>
                                            <input
                                                id="url"
                                                type="url"
                                                value={settings.url || 'http://localhost:1234/v1'}
                                                onChange={(e) => setSettings({ ...settings, url: e.target.value })}
                                                placeholder="http://localhost:1234/v1"
                                                className="w-full bg-theme-bg-secondary border border-theme-border-primary rounded px-3 py-2 text-theme-text-primary focus:outline-none focus:ring-2 focus:ring-ai-main focus:border-transparent"
                                            />
                                        </div>
                                    )}

                                    {settings.provider === 'gemini' && (
                                        <div>
                                            <label htmlFor="apiKey" className="block text-sm font-bold text-theme-text-secondary mb-2">Gemini API Key</label>
                                            <input
                                                id="apiKey"
                                                type="password"
                                                value={settings.apiKey || ''}
                                                onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
                                                placeholder="AIzaSy..."
                                                className="w-full bg-theme-bg-secondary border border-theme-border-primary rounded px-3 py-2 text-theme-text-primary focus:outline-none focus:ring-2 focus:ring-ai-main focus:border-transparent"
                                            />
                                            <p className="mt-1 text-[10px] text-theme-text-tertiary">Key is stored securely in IndexedDB on your device.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-theme-border-primary bg-theme-bg-secondary flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 font-bold rounded text-theme-text-secondary hover:bg-theme-bg-tertiary transition focus:outline-none focus:ring-2 focus:ring-theme-text-secondary"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSave}
                        className="px-4 py-2 font-bold rounded bg-ai-main text-white hover:bg-ai-dark transition shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-theme-bg-secondary focus:ring-ai-main"
                    >
                        Save Settings
                    </button>
                </div>

            </div>
        </div>
    );
};
