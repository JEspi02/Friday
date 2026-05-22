import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getCachedBars } from './idb';
import { openDB } from 'idb';
import type { Bar } from '../types';

vi.mock('idb', () => ({
    openDB: vi.fn(),
}));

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