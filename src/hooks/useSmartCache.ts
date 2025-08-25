import { useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
      console.error(`❌ [useSmartCache] Erro ao carregar cache: ${err}`);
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
      console.log(`💾 [useSmartCache] Cache atualizado: ${config.key}`);
    } catch (err) {
      console.error(`❌ [useSmartCache] Erro ao salvar cache: ${err}`);
    }
  };

  // Limpar cache
  const clearCache = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(cacheKey);
      setCacheData(null);
      setIsDirty(false);
      console.log(`🗑️ [useSmartCache] Cache limpo: ${config.key}`);
    } catch (err) {
      console.error(`❌ [useSmartCache] Erro ao limpar cache: ${err}`);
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
          console.log(`💾 [useSmartCache] Dados carregados do cache: ${config.key}`);
          setCacheData(cached.data);
          setIsLoading(false);
          return cached.data;
        }
      }

      // Se não há cache ou expirou, carregar do banco
      console.log(`🌐 [useSmartCache] Carregando do banco: ${config.key}`);
      const databaseData = await fetchFromDatabase();
      
      // Salvar no cache
      await saveToCache(databaseData);
      setCacheData(databaseData);
      
      console.log(`✅ [useSmartCache] Dados carregados e salvos no cache: ${config.key}`);
      return databaseData;

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      console.error(`❌ [useSmartCache] Erro ao carregar dados: ${errorMsg}`);
      setError(errorMsg);
      
      // Tentar carregar do cache como fallback
      try {
        const cached = await loadFromCache();
        if (cached) {
          console.log(`🔄 [useSmartCache] Fallback para cache: ${config.key}`);
          setCacheData(cached.data);
          return cached.data;
        }
      } catch (cacheErr) {
        console.error(`❌ [useSmartCache] Erro no fallback do cache: ${cacheErr}`);
      }
      
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [cacheKey, fetchFromDatabase]);

  // 2. ATUALIZAR CACHE LOCALMENTE
  const updateCache = useCallback((newData: T) => {
    console.log(`✏️ [useSmartCache] Atualizando cache local: ${config.key}`);
    setCacheData(newData);
    setIsDirty(true); // Marca como dirty
    
    // Marcar como "sujo" (modificado localmente)
    saveToCache(newData, true);
  }, [cacheKey]);

  // 3. SINCRONIZAR COM BANCO (Background)
  const syncWithDatabase = useCallback(async (force = false) => {
    // Evitar múltiplas sincronizações simultâneas
    if (syncState === SyncState.SYNCING && !force) {
      console.log(`⏳ [useSmartCache] Sincronização já em andamento: ${config.key}`);
      return;
    }

    try {
      setSyncState(SyncState.SYNCING);
      console.log(`🔄 [useSmartCache] Iniciando sincronização: ${config.key}`);

      // Carregar dados mais recentes do banco
      const databaseData = await fetchFromDatabase();
      
      // Atualizar cache com dados do banco
      await saveToCache(databaseData, false);
      setCacheData(databaseData);
      setIsDirty(false); // Marca como sincronizado
      
      // Atualizar timestamp da última sincronização
      lastSyncTime.current = Date.now();
      
      setSyncState(SyncState.SYNCED);
      console.log(`✅ [useSmartCache] Sincronização concluída: ${config.key}`);

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      console.error(`❌ [useSmartCache] Erro na sincronização: ${errorMsg}`);
      setSyncState(SyncState.ERROR);
      setError(errorMsg);
    }
  }, [cacheKey, fetchFromDatabase, syncState]);

  // 4. SALVAR NO BANCO
  const saveData = useCallback(async (data?: T) => {
    if (!saveToDatabase) {
      console.warn(`⚠️ [useSmartCache] Função saveToDatabase não fornecida: ${config.key}`);
      return false;
    }

    try {
      const dataToSave = data || cacheData;
      if (!dataToSave) {
        console.warn(`⚠️ [useSmartCache] Nenhum dado para salvar: ${config.key}`);
        return false;
      }

      console.log(`💾 [useSmartCache] Salvando no banco: ${config.key}`);
      await saveToDatabase(dataToSave);
      
      // Marcar como sincronizado
      await saveToCache(dataToSave, false);
      setIsDirty(false); // Marca como sincronizado
      setSyncState(SyncState.SYNCED);
      
      console.log(`✅ [useSmartCache] Dados salvos no banco: ${config.key}`);
      return true;

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      console.error(`❌ [useSmartCache] Erro ao salvar no banco: ${errorMsg}`);
      setError(errorMsg);
      return false;
    }
  }, [cacheKey, saveToDatabase, cacheData]);

  // ===== INICIALIZAÇÃO =====

  useEffect(() => {
    if (!isInitialized.current) {
      console.log(`🚀 [useSmartCache] Inicializando: ${config.key}`);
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
