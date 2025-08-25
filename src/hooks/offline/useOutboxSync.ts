import { useState, useEffect, useCallback, useRef } from 'react';
import { databaseService } from '../../services/database/databaseService';
import { useConnectivity } from './useConnectivity';
import { syncAlgorithm, SyncTrigger, OutboxItem, SyncResult } from '../../utils/sync/syncAlgorithm';

// Estados do outbox
export interface OutboxState {
  pendingCount: number;
  errorCount: number;
  isProcessing: boolean;
  lastSyncTime: number;
  currentBatch: string | null;
}

// Configuração do hook
export interface UseOutboxSyncConfig {
  autoProcess: boolean; // se deve processar automaticamente
  processInterval: number; // intervalo entre processamentos em ms
  batchSize: number; // tamanho do lote para processamento
  maxRetries: number; // máximo de tentativas
}

// Hook principal para sincronização do outbox
export function useOutboxSync(config: Partial<UseOutboxSyncConfig> = {}) {
  const {
    autoProcess = true,
    processInterval = 30000, // 30 segundos
    batchSize = 15,
    maxRetries = 5
  } = config;

  // Estados
  const [outboxState, setOutboxState] = useState<OutboxState>({
    pendingCount: 0,
    errorCount: 0,
    isProcessing: false,
    lastSyncTime: 0,
    currentBatch: null
  });

  // Hooks
  const { isOnline, checkConnectivity } = useConnectivity();
  
  // Refs para controle
  const isMounted = useRef(true);
  const processIntervalRef = useRef<NodeJS.Timeout>();
  const isProcessingRef = useRef(false);

  // ===== FUNÇÕES PRINCIPAIS =====

  // Adicionar item ao outbox
  const enqueue = useCallback(async (
    kind: 'answer' | 'attachment',
    payload: any,
    filePath?: string
  ): Promise<string> => {
    try {
      // Gerar UUID único para idempotência
      const requestId = generateUUID();
      
      // Adicionar ao outbox
      const outboxId = await databaseService.addToOutbox({
        request_id: requestId,
        kind,
        payload: JSON.stringify(payload),
        file_path: filePath,
        status: 'queued',
        retry_count: 0,
        last_error: undefined,
        next_retry_at: undefined
      });

      console.log(`📥 [useOutboxSync] Item adicionado ao outbox: ${requestId} (${kind})`);
      
      // Atualizar estado
      updateOutboxState();
      
      return requestId;
    } catch (error) {
      console.error('❌ [useOutboxSync] Erro ao adicionar ao outbox:', error);
      throw error;
    }
  }, []);

  // Processar outbox
  const process = useCallback(async (force = false): Promise<SyncResult | null> => {
    if (!isOnline && !force) {
      console.log('🔌 [useOutboxSync] Sem conectividade, aguardando...');
      return null;
    }

    if (isProcessingRef.current && !force) {
      console.log('⏳ [useOutboxSync] Processamento já em andamento');
      return null;
    }

    try {
      isProcessingRef.current = true;
      setOutboxState(prev => ({ ...prev, isProcessing: true }));

      console.log('🔄 [useOutboxSync] Iniciando processamento do outbox...');

      // 1. Buscar itens pendentes
      const pendingItems = await databaseService.getOutboxItems('queued');
      
      if (pendingItems.length === 0) {
        console.log('✅ [useOutboxSync] Nenhum item pendente para processar');
        return {
          success: true,
          synced_count: 0,
          error_count: 0,
          errors: [],
          duration_ms: 0
        };
      }

      // 2. Filtrar itens que podem ser processados
      const processableItems = pendingItems.filter(item => 
        item.retry_count < maxRetries &&
        (!item.next_retry_at || item.next_retry_at <= Date.now())
      );

      if (processableItems.length === 0) {
        console.log('⏰ [useOutboxSync] Todos os itens pendentes aguardando retry');
        return {
          success: true,
          synced_count: 0,
          error_count: 0,
          errors: [],
          duration_ms: 0
        };
      }

      // 3. Processar usando o algoritmo de sync
      const result = await syncAlgorithm.processOutbox(
        processableItems,
        { isOnline, isConnected: isOnline, connectionType: 'wifi', lastCheck: Date.now(), isChecking: false },
        createApiClient(), // Mock API client para testes
        databaseService
      );

      // 4. Atualizar estado
      setOutboxState(prev => ({
        ...prev,
        isProcessing: false,
        lastSyncTime: Date.now()
      }));

      console.log(`✅ [useOutboxSync] Processamento concluído:`, result);
      return result;

    } catch (error) {
      console.error('❌ [useOutboxSync] Erro no processamento:', error);
      
      setOutboxState(prev => ({ ...prev, isProcessing: false }));
      
      return {
        success: false,
        synced_count: 0,
        error_count: 1,
        errors: [{ item_id: 0, error: error instanceof Error ? error.message : 'Erro desconhecido' }],
        duration_ms: 0
      };
    } finally {
      isProcessingRef.current = false;
    }
  }, [isOnline, maxRetries]);

  // Forçar processamento
  const forceProcess = useCallback(async (): Promise<SyncResult | null> => {
    return await process(true);
  }, [process]);

  // Limpar itens sincronizados
  const clearSynced = useCallback(async (): Promise<void> => {
    try {
      await databaseService.clearSyncedOutboxItems();
      console.log('🗑️ [useOutboxSync] Itens sincronizados removidos');
      updateOutboxState();
    } catch (error) {
      console.error('❌ [useOutboxSync] Erro ao limpar itens sincronizados:', error);
    }
  }, []);

  // Retry de itens com erro
  const retryErrors = useCallback(async (): Promise<void> => {
    try {
      // Resetar status de itens com erro para 'queued'
      const errorItems = await databaseService.getOutboxItems('error');
      
      for (const item of errorItems) {
        if (item.retry_count < maxRetries) {
          await databaseService.updateOutboxItemStatus(item.id, 'queued');
        }
      }
      
      console.log(`🔄 [useOutboxSync] ${errorItems.length} itens com erro resetados para retry`);
      updateOutboxState();
      
      // Processar novamente
      await process();
    } catch (error) {
      console.error('❌ [useOutboxSync] Erro ao retry de itens com erro:', error);
    }
  }, [maxRetries, process]);

  // ===== FUNÇÕES AUXILIARES =====

  // Atualizar estado do outbox
  const updateOutboxState = useCallback(async () => {
    try {
      const stats = await databaseService.getSyncStats();
      
      setOutboxState(prev => ({
        ...prev,
        pendingCount: stats.total_pending,
        errorCount: stats.total_errors
      }));
    } catch (error) {
      console.error('❌ [useOutboxSync] Erro ao atualizar estado:', error);
    }
  }, []);

  // Gerar UUID único
  const generateUUID = (): string => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };

  // Criar cliente API mock (para testes)
  const createApiClient = () => ({
    post: async (url: string, data: any, options: any) => {
      // Simular delay de rede
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simular sucesso (90% das vezes)
      if (Math.random() > 0.1) {
        return { ok: true, status: 200 };
      } else {
        throw new Error('Erro simulado da API');
      }
    },
    uploadFile: async (filePath: string, options: any) => {
      // Simular upload
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      if (Math.random() > 0.1) {
        return { ok: true, status: 200, json: () => Promise.resolve({ url: `https://example.com/files/${Date.now()}` }) };
      } else {
        throw new Error('Erro simulado no upload');
      }
    }
  });

  // ===== TRIGGERS AUTOMÁTICOS =====

  // Processar quando voltar online
  useEffect(() => {
    if (isOnline && outboxState.pendingCount > 0) {
      console.log('🌐 [useOutboxSync] Conectividade restaurada, processando outbox...');
      process();
    }
  }, [isOnline, outboxState.pendingCount, process]);

  // Processamento automático
  useEffect(() => {
    if (autoProcess && isOnline) {
      processIntervalRef.current = setInterval(() => {
        if (outboxState.pendingCount > 0 && !outboxState.isProcessing) {
          console.log('⏰ [useOutboxSync] Processamento automático do outbox...');
          process();
        }
      }, processInterval);
    }

    return () => {
      if (processIntervalRef.current) {
        clearInterval(processIntervalRef.current);
      }
    };
  }, [autoProcess, isOnline, outboxState.pendingCount, outboxState.isProcessing, processInterval, process]);

  // ===== INICIALIZAÇÃO =====

  useEffect(() => {
    isMounted.current = true;

    // Inicializar estado
    updateOutboxState();

    // Verificar conectividade
    checkConnectivity();

    return () => {
      isMounted.current = false;
      
      if (processIntervalRef.current) {
        clearInterval(processIntervalRef.current);
      }
    };
  }, [updateOutboxState, checkConnectivity]);

  // ===== RETORNO DO HOOK =====

  return {
    // Estados
    ...outboxState,
    
    // Funções principais
    enqueue,
    process,
    forceProcess,
    clearSynced,
    retryErrors,
    
    // Utilitários
    hasPendingItems: outboxState.pendingCount > 0,
    hasErrors: outboxState.errorCount > 0,
    canProcess: isOnline && !outboxState.isProcessing,
    
    // Estatísticas
    stats: {
      pending: outboxState.pendingCount,
      errors: outboxState.errorCount,
      lastSync: outboxState.lastSyncTime
    }
  };
}

// ===== HOOKS ESPECIALIZADOS =====

// Hook para sincronização automática
export function useAutoOutboxSync() {
  return useOutboxSync({ autoProcess: true, processInterval: 30000 });
}

// Hook para sincronização manual
export function useManualOutboxSync() {
  return useOutboxSync({ autoProcess: false });
}

// Hook para sincronização rápida (intervalo menor)
export function useFastOutboxSync() {
  return useOutboxSync({ autoProcess: true, processInterval: 10000, batchSize: 10 });
}

// Hook para sincronização conservadora (intervalo maior, lotes menores)
export function useConservativeOutboxSync() {
  return useOutboxSync({ autoProcess: true, processInterval: 60000, batchSize: 5, maxRetries: 3 });
}
