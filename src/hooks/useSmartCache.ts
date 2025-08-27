import { useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logCache, logError, logWarning } from '../utils/logging/logger';

// Estados de sincronização
export enum SyncState {
  IDLE = 'idle',           // Sem sincronização
  SYNCING = 'syncing',     // Sincronizando com banco
  SYNCED = 'synced',       // Sincronizado com sucesso
  ERROR = 'error'          // Erro na sincronização
}

// Interface para dados do cache
export interface CacheData<T> {
  data: T;
  timestamp: number;
  version: string;
  isDirty: boolean; // Indica se foi modificado localmente
}

// Configuração do cache
export interface CacheConfig {
  key: string;
  version: string;
  ttl?: number; // Time to live em milissegundos
  autoSync?: boolean; // Sincronização automática
}

// Hook principal para cache inteligente
export function useSmartCache<T>(
  config: CacheConfig,
  fetchFromDatabase: () => Promise<T>,
  saveToDatabase?: (data: T) => Promise<void>
) {
  // Estados
  const [cacheData, setCacheData] = useState<T | null>(null);
  const [syncState, setSyncState] = useState<SyncState>(SyncState.IDLE);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false); // Estado separado para isDirty
  
  // Refs para controle
  const isInitialized = useRef(false);
  const lastSyncTime = useRef<number>(0);
  const syncTimeoutRef = useRef<NodeJS.Timeout>();

  // Chave única para o cache
  const cacheKey = `${config.key}_${config.version}`;

  // ===== FUNÇÕES AUXILIARES =====

  // Verificar se cache expirou
  const isExpired = (cached: CacheData<T>): boolean => {
    if (!config.ttl) return false;
    return Date.now() - cached.timestamp > config.ttl;
  };

  // Carregar do cache
  const loadFromCache = async (): Promise<CacheData<T> | null> => {
    try {
      const cached = await AsyncStorage.getItem(cacheKey);
      return cached ? JSON.parse(cached) : null;
    } catch (err) {
      logError('useSmartCache', 'Erro ao carregar cache', { error: err });
      return null;
    }
  };

  // Salvar no cache
  const saveToCache = async (data: T, isDirty = false) => {
    try {
      const cacheData: CacheData<T> = {
        data,
        timestamp: Date.now(),
        version: config.version,
        isDirty
      };
      
      await AsyncStorage.setItem(cacheKey, JSON.stringify(cacheData));
      logCache('cache_atualizado', config.key, { timestamp: Date.now(), isDirty });
    } catch (err) {
      logError('useSmartCache', 'Erro ao salvar cache', { error: err, key: config.key });
    }
  };

  // Limpar cache
  const clearCache = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(cacheKey);
      setCacheData(null);
      setIsDirty(false);
      logCache('cache_limpo', config.key, { timestamp: Date.now() });
    } catch (err) {
      logError('useSmartCache', 'Erro ao limpar cache', { error: err, key: config.key });
    }
  }, [cacheKey]);

  // ===== FUNÇÕES PRINCIPAIS =====

  // 1. CARREGAR DADOS (Cache First)
  const loadData = useCallback(async (forceFromDatabase = false) => {
    try {
      setIsLoading(true);
      setError(null);

      if (!forceFromDatabase) {
        // Tentar carregar do cache primeiro
        const cached = await loadFromCache();
        if (cached && !isExpired(cached)) {
          logCache('dados_carregados_cache', config.key, { timestamp: Date.now() });
          setCacheData(cached.data);
          setIsLoading(false);
          return cached.data;
        }
      }

      // Se não há cache ou expirou, carregar do banco
      logCache('carregando_banco', config.key, { timestamp: Date.now() });
      const databaseData = await fetchFromDatabase();
      
      // Salvar no cache
      await saveToCache(databaseData, false);
      setCacheData(databaseData);
      
      logCache('dados_carregados_banco', config.key, { timestamp: Date.now() });
      return databaseData;

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      logError('useSmartCache', 'Erro ao carregar dados', { error: errorMsg, key: config.key });
      setError(errorMsg);
      
      // Tentar carregar do cache como fallback
      try {
        const cached = await loadFromCache();
        if (cached) {
          logCache('fallback_cache', config.key, { timestamp: Date.now() });
          setCacheData(cached.data);
          return cached.data;
        }
      } catch (cacheErr) {
        logError('useSmartCache', 'Erro no fallback do cache', { error: cacheErr, key: config.key });
      }
      
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [cacheKey, fetchFromDatabase]);

  // 2. ATUALIZAR CACHE LOCALMENTE
  const updateCache = useCallback((newData: T) => {
    logCache('cache_atualizado_local', config.key, { timestamp: Date.now() });
    setCacheData(newData);
    setIsDirty(true); // Marca como dirty
    
    // Marcar como "sujo" (modificado localmente)
    saveToCache(newData, true);
  }, [cacheKey]);

  // 3. SINCRONIZAR COM BANCO (Background)
  const syncWithDatabase = useCallback(async (force = false) => {
    // Evitar múltiplas sincronizações simultâneas
    if (syncState === SyncState.SYNCING && !force) {
      logCache('sincronizacao_andamento', config.key, { timestamp: Date.now() });
      return;
    }

    try {
      setSyncState(SyncState.SYNCING);
      logCache('sincronizacao_iniciada', config.key, { timestamp: Date.now() });

      // Carregar dados mais recentes do banco
      const databaseData = await fetchFromDatabase();
      
      // Atualizar cache com dados do banco
      await saveToCache(databaseData, false);
      setCacheData(databaseData);
      setIsDirty(false); // Marca como sincronizado
      
      // Atualizar timestamp da última sincronização
      lastSyncTime.current = Date.now();
      
      setSyncState(SyncState.SYNCED);
      logCache('sincronizacao_concluida', config.key, { timestamp: Date.now() });

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      logError('useSmartCache', 'Erro na sincronização', { error: errorMsg, key: config.key });
      setSyncState(SyncState.ERROR);
      setError(errorMsg);
    }
  }, [cacheKey, fetchFromDatabase, syncState]);

  // 4. SALVAR NO BANCO
  const saveData = useCallback(async (data?: T) => {
    if (!saveToDatabase) {
      logWarning('useSmartCache', 'Função saveToDatabase não fornecida', { key: config.key });
      return false;
    }

    try {
      const dataToSave = data || cacheData;
      if (!dataToSave) {
        logWarning('useSmartCache', 'Nenhum dado para salvar', { key: config.key });
        return false;
      }

      logCache('salvando_banco', config.key, { timestamp: Date.now() });
      await saveToDatabase(dataToSave);
      
      // Marcar como sincronizado
      await saveToCache(dataToSave, false);
      setIsDirty(false); // Marca como sincronizado
      setSyncState(SyncState.SYNCED);
      
      logCache('dados_salvos_banco', config.key, { timestamp: Date.now() });
      return true;

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      logError('useSmartCache', 'Erro ao salvar no banco', { error: errorMsg, key: config.key });
      setError(errorMsg);
      return false;
    }
  }, [cacheKey, saveToDatabase, cacheData]);

  // ===== INICIALIZAÇÃO =====

  useEffect(() => {
    if (!isInitialized.current) {
      logCache('inicializando', config.key, { timestamp: Date.now() });
      loadData(false);
      isInitialized.current = true;
    }
  }, []);

  // Sincronização automática (se configurada)
  useEffect(() => {
    if (config.autoSync && syncState === SyncState.SYNCED) {
      const interval = setInterval(() => {
        const timeSinceLastSync = Date.now() - lastSyncTime.current;
        if (timeSinceLastSync > (config.ttl || 300000)) { // 5 min padrão
          syncWithDatabase();
        }
      }, 60000); // Verificar a cada minuto

      return () => clearInterval(interval);
    }
  }, [config.autoSync, syncState, config.ttl, syncWithDatabase]);

  // ===== RETORNO DO HOOK =====

  return {
    // Dados
    data: cacheData,
    isLoading,
    error,
    syncState,
    
    // Funções
    loadData,
    updateCache,
    syncWithDatabase,
    saveData,
    clearCache,
    
    // Estados
    isDirty: isDirty, // Retorna o estado dirty
    lastSyncTime: lastSyncTime.current,
    
    // Utilitários
    refresh: () => loadData(true),
    forceSync: () => syncWithDatabase(true)
  };
}
