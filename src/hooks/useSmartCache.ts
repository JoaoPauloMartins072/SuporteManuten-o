import { useState, useEffect, useCallback } from 'react';

// Interface para dados do cache
interface CacheData<T> {
  data: T | null;
  isLoading: boolean;
  error: any;
  syncState: 'idle' | 'syncing' | 'error';
  lastSync: number;
}

// Interface para configuração do cache
interface CacheConfig {
  key: string;
  version: string;
  ttl: number; // Time to live em ms
  autoSync: boolean;
}

// Hook para cache inteligente
export function useSmartCache<T>(
  config: CacheConfig,
  fetchFunction: () => Promise<T>
) {
  const [cacheData, setCacheData] = useState<CacheData<T>>({
    data: null,
    isLoading: true,
    error: null,
    syncState: 'idle',
    lastSync: 0
  });

  // Função para carregar dados
  const loadData = useCallback(async () => {
    try {
      setCacheData(prev => ({ ...prev, isLoading: true, error: null }));
      
      const data = await fetchFunction();
      
      setCacheData(prev => ({
        ...prev,
        data,
        isLoading: false,
        lastSync: Date.now()
      }));
      
      return data;
    } catch (error) {
      setCacheData(prev => ({
        ...prev,
        isLoading: false,
        error
      }));
      throw error;
    }
  }, [fetchFunction]);

  // Função para atualizar cache
  const updateCache = useCallback((newData: T) => {
    setCacheData(prev => ({
      ...prev,
      data: newData,
      lastSync: Date.now()
    }));
  }, []);

  // Função para sincronizar com banco
  const syncWithDatabase = useCallback(async () => {
    try {
      setCacheData(prev => ({ ...prev, syncState: 'syncing' }));
      await loadData();
      setCacheData(prev => ({ ...prev, syncState: 'idle' }));
    } catch (error) {
      setCacheData(prev => ({ ...prev, syncState: 'error' }));
      throw error;
    }
  }, [loadData]);

  // Função para salvar dados
  const saveData = useCallback((data: T) => {
    updateCache(data);
  }, [updateCache]);

  // Função para refresh
  const refresh = useCallback(async () => {
    return await loadData();
  }, [loadData]);

  // Carregar dados na inicialização
  useEffect(() => {
    loadData();
  }, [loadData]);

  return {
    data: cacheData.data,
    isLoading: cacheData.isLoading,
    error: cacheData.error,
    syncState: cacheData.syncState,
    loadData,
    updateCache,
    syncWithDatabase,
    saveData,
    refresh
  };
}
