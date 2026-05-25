import { useState, useEffect, useCallback } from 'react';
import { Constellation } from '../types';
import { offlineConstellations } from '../data/offlineConstellations';

interface OfflineHook {
  isOnline: boolean;
  isOffline: boolean;
  cachedConstellations: Constellation[];
  lastSyncTime: Date | null;
  syncToCache: (constellations: Constellation[]) => void;
  getFromCache: (id: string) => Constellation | undefined;
  clearCache: () => void;
}

const CACHE_KEY = 'constellation_cache';
const LAST_SYNC_KEY = 'constellation_last_sync';

const useOfflineSupport = (): OfflineHook => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [cachedConstellations, setCachedConstellations] = useState<Constellation[]>([]);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      try {
        setCachedConstellations(JSON.parse(cached));
      } catch {
        setCachedConstellations(offlineConstellations);
      }
    } else {
      setCachedConstellations(offlineConstellations);
    }

    const lastSync = localStorage.getItem(LAST_SYNC_KEY);
    if (lastSync) {
      setLastSyncTime(new Date(lastSync));
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const syncToCache = useCallback((constellations: Constellation[]) => {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(constellations));
      localStorage.setItem(LAST_SYNC_KEY, new Date().toISOString());
      setCachedConstellations(constellations);
      setLastSyncTime(new Date());
    } catch (error) {
      console.warn('Failed to cache constellations:', error);
    }
  }, []);

  const getFromCache = useCallback((id: string): Constellation | undefined => {
    return cachedConstellations.find(c => c.id === id);
  }, [cachedConstellations]);

  const clearCache = useCallback(() => {
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem(LAST_SYNC_KEY);
    setCachedConstellations([]);
    setLastSyncTime(null);
  }, []);

  return {
    isOnline,
    isOffline: !isOnline,
    cachedConstellations,
    lastSyncTime,
    syncToCache,
    getFromCache,
    clearCache,
  };
};

export default useOfflineSupport;
