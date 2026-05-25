export interface AISettings {
    apiKey?: string;
    url?: string;
    provider: 'gemini' | 'lm-studio';
    geminiKey?: string;
    lmStudioUrl?: string;
    modelName?: string;
}

export const analyzeWithScout = async (prompt: string, settings: AISettings) => {
    // 1. Retrieve the token from storage
    const token = localStorage.getItem('token');

    // 2. HARD STOP: If there is no token, don't even try to fetch.
    if (!token) {
        throw new Error("AUTH_MISSING"); // Your React UI should catch this and show a Login screen
    }

    // 3. Build the headers dynamically
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
    };

    const response = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
            prompt,
            provider: settings.provider,
            api_key: settings.geminiKey,
            base_url: settings.lmStudioUrl,
            model_name: settings.modelName || (settings.provider === 'gemini' ? 'gemini-1.5-flash' : 'lms-default')
        }),
    });

    // 4. Handle token expiration gracefully
    if (response.status === 401) {
        localStorage.removeItem('token'); // Clear the dead token
        // Depending on your router, you might want to emit an event or redirect here
        throw new Error("AUTH_EXPIRED");
    }

    if (!response.ok) throw new Error('Scout failed to respond');
    const data = await response.json();
    return data.analysis;
};