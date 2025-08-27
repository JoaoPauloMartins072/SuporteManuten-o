import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { logCache, logError, logQueue } from '../utils/logging/logger';

// Estados de sincronização
export enum CacheSyncState {
  IDLE = 'idle',
  SYNCING = 'syncing',
  SYNCED = 'synced',
  ERROR = 'error',
  PENDING = 'pending'
}

// Interface para dados de sincronização
export interface CacheSyncData {
  state: CacheSyncState;
  lastSyncTime: number;
  pendingItems: number;
  error?: string;
}

// Contexto para sincronização de cache
interface CacheSyncContextType {
  // Estado atual
  syncState: CacheSyncState;
  pendingItems: number;
  lastSyncTime: number;
  error?: string;
  
  // Funções de sincronização
  syncAllCaches: () => Promise<void>;
  markAsPending: (componentId: string) => void;
  clearPending: (componentId: string) => void;
  
  // Listeners para componentes
  addSyncListener: (componentId: string, callback: () => void) => void;
  removeSyncListener: (componentId: string) => void;
}

const CacheSyncContext = createContext<CacheSyncContextType | undefined>(undefined);

// Provider do contexto
export const CacheSyncProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [syncState, setSyncState] = useState<CacheSyncState>(CacheSyncState.IDLE);
  const [pendingItems, setPendingItems] = useState(0);
  const [lastSyncTime, setLastSyncTime] = useState(0);
  const [error, setError] = useState<string | undefined>();
  
  // Listeners para componentes
  const [syncListeners, setSyncListeners] = useState<Map<string, () => void>>(new Map());

  // Sincronizar todos os caches
  const syncAllCaches = useCallback(async () => {
    if (syncState === CacheSyncState.SYNCING) {
      logCache('sincronizacao_andamento', 'cache_sync', { timestamp: Date.now() });
      return;
    }

    try {
      setSyncState(CacheSyncState.SYNCING);
      setError(undefined);
      logCache('sincronizacao_iniciada', 'cache_sync', { timestamp: Date.now() });

      // Notificar todos os componentes para sincronizar
      const syncPromises = Array.from(syncListeners.values()).map(callback => {
        try {
          return callback();
        } catch (err) {
          logError('CacheSyncContext', 'Erro ao sincronizar componente', { error: err });
          return Promise.resolve();
        }
      });

      await Promise.all(syncPromises);
      
      setSyncState(CacheSyncState.SYNCED);
      setLastSyncTime(Date.now());
      setPendingItems(0);
      logCache('sincronizacao_concluida', 'cache_sync', { timestamp: Date.now() });

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erro desconhecido';
      logError('CacheSyncContext', 'Erro na sincronização', { error: errorMsg });
      setSyncState(CacheSyncState.ERROR);
      setError(errorMsg);
    }
  }, [syncState, syncListeners]);

  // Marcar como pendente
  const markAsPending = useCallback((componentId: string) => {
    logCache('componente_pendente', 'cache_sync', { componentId, timestamp: Date.now() });
    setPendingItems(prev => prev + 1);
    
    // Se não estiver sincronizando, marcar como pendente
    if (syncState !== CacheSyncState.SYNCING) {
      setSyncState(CacheSyncState.PENDING);
    }
  }, [syncState]);

  // Limpar pendente
  const clearPending = useCallback((componentId: string) => {
    logCache('pendente_limpo', 'cache_sync', { componentId, timestamp: Date.now() });
    setPendingItems(prev => Math.max(0, prev - 1));
    
    // Se não há mais pendentes, voltar para sincronizado
    if (pendingItems <= 1 && syncState === CacheSyncState.PENDING) {
      setSyncState(CacheSyncState.SYNCED);
    }
  }, [pendingItems, syncState]);

  // Adicionar listener de sincronização
  const addSyncListener = useCallback((componentId: string, callback: () => void) => {
    logCache('listener_adicionado', 'cache_sync', { componentId, timestamp: Date.now() });
    setSyncListeners(prev => new Map(prev).set(componentId, callback));
  }, []);

  // Remover listener de sincronização
  const removeSyncListener = useCallback((componentId: string) => {
    logCache('listener_removido', 'cache_sync', { componentId, timestamp: Date.now() });
    setSyncListeners(prev => {
      const newMap = new Map(prev);
      newMap.delete(componentId);
      return newMap;
    });
  }, []);

  const contextValue: CacheSyncContextType = {
    syncState,
    pendingItems,
    lastSyncTime,
    error,
    syncAllCaches,
    markAsPending,
    clearPending,
    addSyncListener,
    removeSyncListener
  };

  return (
    <CacheSyncContext.Provider value={contextValue}>
      {children}
    </CacheSyncContext.Provider>
  );
};

// Hook para usar o contexto
export const useCacheSync = (): CacheSyncContextType => {
  const context = useContext(CacheSyncContext);
  if (!context) {
    throw new Error('useCacheSync deve ser usado dentro de CacheSyncProvider');
  }
  return context;
};
