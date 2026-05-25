import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getCachedBars, initDB, setCachedBars, getAISettings, setAISettings, getWatchlistIDB, setWatchlistIDB } from './idb';
import { openDB } from 'idb';
import type { Bar } from '../types';

vi.mock('idb', () => ({
    openDB: vi.fn(),
}));

describe('initDB', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should call openDB with correct parameters and handle upgrade (creates stores)', async () => {
        const mockDb = {
            objectStoreNames: {
                contains: vi.fn().mockReturnValue(false)
            },
            createObjectStore: vi.fn()
        };

        let upgradeCallback: any;
        (openDB as any).mockImplementation((name: string, version: number, options: any) => {
            upgradeCallback = options.upgrade;
            return Promise.resolve(mockDb);
        });

        await initDB();

        expect(openDB).toHaveBeenCalledWith('friday-cache', 2, expect.any(Object));

        // Simulate upgrade
        upgradeCallback(mockDb);

        expect(mockDb.objectStoreNames.contains).toHaveBeenCalledWith('bars');
        expect(mockDb.createObjectStore).toHaveBeenCalledWith('bars');
        expect(mockDb.objectStoreNames.contains).toHaveBeenCalledWith('settings');
        expect(mockDb.createObjectStore).toHaveBeenCalledWith('settings');
        expect(mockDb.objectStoreNames.contains).toHaveBeenCalledWith('watchlist');
        expect(mockDb.createObjectStore).toHaveBeenCalledWith('watchlist');
    });

    it('should not create object stores if they already exist', async () => {
        const mockDb = {
            objectStoreNames: {
                contains: vi.fn().mockReturnValue(true)
            },
            createObjectStore: vi.fn()
        };

        let upgradeCallback: any;
        (openDB as any).mockImplementation((name: string, version: number, options: any) => {
            upgradeCallback = options.upgrade;
            return Promise.resolve(mockDb);
        });

        await initDB();

        // Simulate upgrade
        upgradeCallback(mockDb);

        expect(mockDb.objectStoreNames.contains).toHaveBeenCalledWith('bars');
        expect(mockDb.objectStoreNames.contains).toHaveBeenCalledWith('settings');
        expect(mockDb.objectStoreNames.contains).toHaveBeenCalledWith('watchlist');
        expect(mockDb.createObjectStore).not.toHaveBeenCalled();
    });
});

describe('setCachedBars', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, 'error').mockImplementation(() => {});
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('should set cached bars correctly', async () => {
        const mockBars: Bar[] = [{ time: 1000, open: 1, high: 2, low: 0, close: 1, volume: 100 }];
        const mockStore = {
            put: vi.fn(),
        };
        const mockTx = {
            objectStore: vi.fn().mockReturnValue(mockStore),
            done: Promise.resolve(),
        };
        const mockDb = {
            transaction: vi.fn().mockReturnValue(mockTx),
        };
        (openDB as any).mockResolvedValue(mockDb);

        await setCachedBars('AAPL', mockBars);

        expect(openDB).toHaveBeenCalledWith('friday-cache', 2, expect.any(Object));
        expect(mockDb.transaction).toHaveBeenCalledWith('bars', 'readwrite');
        expect(mockTx.objectStore).toHaveBeenCalledWith('bars');
        expect(mockStore.put).toHaveBeenCalledWith(
            { ts: expect.any(Number), val: mockBars },
            'AAPL'
        );
    });

    it('should catch error and log it on idb failure', async () => {
        const mockBars: Bar[] = [{ time: 1000, open: 1, high: 2, low: 0, close: 1, volume: 100 }];
        const mockError = new Error('Simulated IDB set error');
        (openDB as any).mockRejectedValue(mockError);

        await setCachedBars('AAPL', mockBars);

        expect(console.error).toHaveBeenCalledWith('IDB set error', mockError);
    });
});

describe('getAISettings', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should return settings if they exist', async () => {
        const mockSettings = { someSetting: 'value' };
        const mockStore = {
            get: vi.fn().mockResolvedValue(mockSettings),
        };
        const mockTx = {
            objectStore: vi.fn().mockReturnValue(mockStore),
        };
        const mockDb = {
            transaction: vi.fn().mockReturnValue(mockTx),
        };
        (openDB as any).mockResolvedValue(mockDb);

        const result = await getAISettings();

        expect(result).toEqual(mockSettings);
        expect(openDB).toHaveBeenCalledWith('friday-cache', 2, expect.any(Object));
        expect(mockDb.transaction).toHaveBeenCalledWith('settings', 'readonly');
        expect(mockTx.objectStore).toHaveBeenCalledWith('settings');
        expect(mockStore.get).toHaveBeenCalledWith('ai_settings');
    });

    it('should return null if settings do not exist', async () => {
        const mockStore = {
            get: vi.fn().mockResolvedValue(undefined),
        };
        const mockTx = {
            objectStore: vi.fn().mockReturnValue(mockStore),
        };
        const mockDb = {
            transaction: vi.fn().mockReturnValue(mockTx),
        };
        (openDB as any).mockResolvedValue(mockDb);

        const result = await getAISettings();

        expect(result).toBeNull();
    });

    it('should catch error, log it, and return null on idb failure', async () => {
        const mockError = new Error('Simulated IDB get settings error');
        (openDB as any).mockRejectedValue(mockError);

        const result = await getAISettings();

        expect(result).toBeNull();
        expect(console.error).toHaveBeenCalledWith('IDB get settings error', mockError);
    });
});

describe('setAISettings', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should set settings correctly', async () => {
        const mockSettings = { temperature: 0.7 } as any;
        const mockStore = {
            put: vi.fn(),
        };
        const mockTx = {
            objectStore: vi.fn().mockReturnValue(mockStore),
            done: Promise.resolve(),
        };
        const mockDb = {
            transaction: vi.fn().mockReturnValue(mockTx),
        };
        (openDB as any).mockResolvedValue(mockDb);

        await setAISettings(mockSettings);

        expect(openDB).toHaveBeenCalledWith('friday-cache', 2, expect.any(Object));
        expect(mockDb.transaction).toHaveBeenCalledWith('settings', 'readwrite');
        expect(mockTx.objectStore).toHaveBeenCalledWith('settings');
        expect(mockStore.put).toHaveBeenCalledWith(mockSettings, 'ai_settings');
    });

    it('should catch error and log it on idb failure', async () => {
        const mockSettings = { temperature: 0.7 } as any;
        const mockError = new Error('Simulated IDB set settings error');
        (openDB as any).mockRejectedValue(mockError);

        await setAISettings(mockSettings);

        expect(console.error).toHaveBeenCalledWith('IDB set settings error', mockError);
    });
});

describe('getWatchlistIDB', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should return watchlist if it exists', async () => {
        const mockWatchlist = ['AAPL', 'MSFT'];
        const mockStore = {
            get: vi.fn().mockResolvedValue(mockWatchlist),
        };
        const mockTx = {
            objectStore: vi.fn().mockReturnValue(mockStore),
        };
        const mockDb = {
            transaction: vi.fn().mockReturnValue(mockTx),
        };
        (openDB as any).mockResolvedValue(mockDb);

        const result = await getWatchlistIDB();

        expect(result).toEqual(mockWatchlist);
        expect(openDB).toHaveBeenCalledWith('friday-cache', 2, expect.any(Object));
        expect(mockDb.transaction).toHaveBeenCalledWith('watchlist', 'readonly');
        expect(mockTx.objectStore).toHaveBeenCalledWith('watchlist');
        expect(mockStore.get).toHaveBeenCalledWith('watchlist');
    });

    it('should return null if watchlist does not exist', async () => {
        const mockStore = {
            get: vi.fn().mockResolvedValue(undefined),
        };
        const mockTx = {
            objectStore: vi.fn().mockReturnValue(mockStore),
        };
        const mockDb = {
            transaction: vi.fn().mockReturnValue(mockTx),
        };
        (openDB as any).mockResolvedValue(mockDb);

        const result = await getWatchlistIDB();

        expect(result).toBeNull();
    });

    it('should catch error, log it, and return null on idb failure', async () => {
        const mockError = new Error('Simulated IDB get watchlist error');
        (openDB as any).mockRejectedValue(mockError);

        const result = await getWatchlistIDB();

        expect(result).toBeNull();
        expect(console.error).toHaveBeenCalledWith('IDB get watchlist error', mockError);
    });
});

describe('setWatchlistIDB', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should set watchlist correctly', async () => {
        const mockWatchlist = ['AAPL', 'MSFT'];
        const mockStore = {
            put: vi.fn(),
        };
        const mockTx = {
            objectStore: vi.fn().mockReturnValue(mockStore),
            done: Promise.resolve(),
        };
        const mockDb = {
            transaction: vi.fn().mockReturnValue(mockTx),
        };
        (openDB as any).mockResolvedValue(mockDb);

        await setWatchlistIDB(mockWatchlist);

        expect(openDB).toHaveBeenCalledWith('friday-cache', 2, expect.any(Object));
        expect(mockDb.transaction).toHaveBeenCalledWith('watchlist', 'readwrite');
        expect(mockTx.objectStore).toHaveBeenCalledWith('watchlist');
        expect(mockStore.put).toHaveBeenCalledWith(mockWatchlist, 'watchlist');
    });

    it('should catch error and log it on idb failure', async () => {
        const mockWatchlist = ['AAPL', 'MSFT'];
        const mockError = new Error('Simulated IDB set watchlist error');
        (openDB as any).mockRejectedValue(mockError);

        await setWatchlistIDB(mockWatchlist);

        expect(console.error).toHaveBeenCalledWith('IDB set watchlist error', mockError);
    });
});

describe('getCachedBars', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, 'error').mockImplementation(() => {});
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('should return cached bars if data exists and is within 5 minutes', async () => {
        const mockBars: Bar[] = [{ time: 1000, open: 1, high: 2, low: 0, close: 1, volume: 100 }];
        const mockStore = {
            get: vi.fn().mockResolvedValue({ ts: Date.now(), val: mockBars }),
        };
        const mockTx = {
            objectStore: vi.fn().mockReturnValue(mockStore),
        };
        const mockDb = {
            transaction: vi.fn().mockReturnValue(mockTx),
        };
        (openDB as any).mockResolvedValue(mockDb);

        const result = await getCachedBars('AAPL');

        expect(result).toEqual(mockBars);
        expect(openDB).toHaveBeenCalledWith('friday-cache', 2, expect.any(Object));
        expect(mockDb.transaction).toHaveBeenCalledWith('bars', 'readonly');
        expect(mockTx.objectStore).toHaveBeenCalledWith('bars');
        expect(mockStore.get).toHaveBeenCalledWith('AAPL');
    });

    it('should return null if data does not exist', async () => {
        const mockStore = {
            get: vi.fn().mockResolvedValue(undefined),
        };
        const mockTx = {
            objectStore: vi.fn().mockReturnValue(mockStore),
        };
        const mockDb = {
            transaction: vi.fn().mockReturnValue(mockTx),
        };
        (openDB as any).mockResolvedValue(mockDb);

        const result = await getCachedBars('AAPL');

        expect(result).toBeNull();
    });

    it('should return null if cached data is expired (older than 5 minutes)', async () => {
        const mockBars: Bar[] = [{ time: 1000, open: 1, high: 2, low: 0, close: 1, volume: 100 }];
        // Make it 6 minutes old
        const mockStore = {
            get: vi.fn().mockResolvedValue({ ts: Date.now() - 6 * 60 * 1000, val: mockBars }),
        };
        const mockTx = {
            objectStore: vi.fn().mockReturnValue(mockStore),
        };
        const mockDb = {
            transaction: vi.fn().mockReturnValue(mockTx),
        };
        (openDB as any).mockResolvedValue(mockDb);

        const result = await getCachedBars('AAPL');

        expect(result).toBeNull();
    });

    it('should catch error, log it, and return null on idb failure', async () => {
        const mockError = new Error('Simulated IDB error');
        (openDB as any).mockRejectedValue(mockError);

        const result = await getCachedBars('AAPL');

        expect(result).toBeNull();
        expect(console.error).toHaveBeenCalledWith('IDB get error', mockError);
    });
});