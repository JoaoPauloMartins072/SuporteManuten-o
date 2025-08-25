import { useState, useEffect, useCallback } from 'react';
import { useConnectivity } from './useConnectivity';
import { useLocalStore } from './useLocalStore';
import { useOutboxSync } from './useOutboxSync';
import { syncService } from '../../services/syncService';

// Configuração do sistema offline
export interface OfflineSystemConfig {
  orderServiceId: number;
  formType: 'formulario_ordem' | 'comissionamento' | 'procedimento';
  enableAutoSync: boolean;
  syncInterval: number;
}

// Estado unificado do sistema offline
export interface OfflineSystemState {
  // Conectividade
  isOnline: boolean;
  connectionType: string;
  
  // Dados locais
  hasLocalData: boolean;
  isDataStale: boolean;
  lastDataUpdate: number;
  
  // Sincronização
  isSyncing: boolean;
  pendingItems: number;
  errorItems: number;
  lastSyncTime: number;
  
  // Status geral
  isReady: boolean;
  hasErrors: boolean;
}

// Hook unificado para sistema offline-first
export function useOfflineSystem(config: OfflineSystemConfig) {
  const { orderServiceId, formType, enableAutoSync, syncInterval = 30000 } = config;

  // Hooks individuais
  const connectivity = useConnectivity();
  const formStore = useFormStore(orderServiceId, formType);
  const answersStore = useAnswersStore(orderServiceId);
  const outboxSync = useOutboxSync({ 
    autoProcess: enableAutoSync, 
    processInterval: syncInterval 
  });

  // Estado unificado
  const [systemState, setSystemState] = useState<OfflineSystemState>({
    isOnline: connectivity.isOnline,
    connectionType: connectivity.connectionType,
    hasLocalData: false,
    isDataStale: false,
    lastDataUpdate: 0,
    isSyncing: outboxSync.isProcessing,
    pendingItems: outboxSync.pendingCount,
    errorItems: outboxSync.errorCount,
    lastSyncTime: outboxSync.lastSyncTime,
    isReady: false,
    hasErrors: false
  });

  // ===== FUNÇÕES PRINCIPAIS =====

  // Carregar dados (Cache First + SQLite)
  const loadData = useCallback(async (forceRefresh = false): Promise<void> => {
    try {
      console.log(`🔄 [useOfflineSystem] Carregando dados para OS ${orderServiceId}, tipo ${formType}`);
      
      // Carregar formulário e respostas em paralelo
      const [formData, answersData] = await Promise.all([
        formStore.loadData(forceRefresh),
        answersStore.loadData(forceRefresh)
      ]);

      // Atualizar estado
      setSystemState(prev => ({
        ...prev,
        hasLocalData: !!(formData || answersData),
        lastDataUpdate: Date.now(),
        isDataStale: formStore.isStale || answersStore.isStale
      }));

      console.log(`✅ [useOfflineSystem] Dados carregados com sucesso`);
      
    } catch (error) {
      console.error(`❌ [useOfflineSystem] Erro ao carregar dados:`, error);
      setSystemState(prev => ({ ...prev, hasErrors: true }));
    }
  }, [orderServiceId, formType, formStore, answersStore]);

  // Salvar resposta
  const saveAnswer = useCallback(async (
    quizId: number,
    response: string,
    reprovacao: boolean = false,
    observacao?: string
  ): Promise<boolean> => {
    try {
      console.log(`💾 [useOfflineSystem] Salvando resposta para quiz ${quizId}`);
      
      // 1. Salvar localmente
      const currentAnswers = answersStore.data || [];
      const newAnswer = {
        order_service_id: orderServiceId,
        quiz_id: quizId,
        form_type: formType,
        response,
        reprovacao,
        observacao
      };

      // Verificar se já existe
      const existingIndex = currentAnswers.findIndex(a => a.quiz_id === quizId);
      let updatedAnswers;

      if (existingIndex >= 0) {
        // Atualizar existente
        updatedAnswers = [...currentAnswers];
        updatedAnswers[existingIndex] = { ...updatedAnswers[existingIndex], ...newAnswer };
      } else {
        // Adicionar novo
        updatedAnswers = [...currentAnswers, newAnswer];
      }

      // Salvar no store local
      const saved = await answersStore.saveData(updatedAnswers);
      
      if (saved) {
        // 2. Adicionar ao outbox para sincronização
        await outboxSync.enqueue('answer', newAnswer);
        
        console.log(`✅ [useOfflineSystem] Resposta salva e adicionada ao outbox`);
        return true;
      }

      return false;
    } catch (error) {
      console.error(`❌ [useOfflineSystem] Erro ao salvar resposta:`, error);
      return false;
    }
  }, [orderServiceId, formType, answersStore, outboxSync]);

  // Sincronizar manualmente
  const syncNow = useCallback(async (): Promise<void> => {
    try {
      console.log(`🔄 [useOfflineSystem] Iniciando sincronização manual`);
      
      setSystemState(prev => ({ ...prev, isSyncing: true }));
      
      // Sincronizar usando o serviço principal
      const result = await syncService.syncAll({ 
        type: 'manual', 
        timestamp: Date.now() 
      });
      
      if (result.success) {
        // Marcar dados como sincronizados
        await formStore.markSynced();
        await answersStore.markSynced();
        
        // Atualizar estado
        setSystemState(prev => ({
          ...prev,
          isSyncing: false,
          lastSyncTime: Date.now(),
          pendingItems: result.synced_count,
          errorItems: result.error_count,
          hasErrors: result.error_count > 0
        }));
        
        console.log(`✅ [useOfflineSystem] Sincronização manual concluída`);
      } else {
        throw new Error(`Sincronização falhou: ${result.errors.length} erros`);
      }
      
    } catch (error) {
      console.error(`❌ [useOfflineSystem] Erro na sincronização manual:`, error);
      setSystemState(prev => ({ 
        ...prev, 
        isSyncing: false, 
        hasErrors: true 
      }));
    }
  }, [formStore, answersStore]);

  // Limpar dados locais
  const clearLocalData = useCallback(async (): Promise<void> => {
    try {
      console.log(`🗑️ [useOfflineSystem] Limpando dados locais`);
      
      await Promise.all([
        formStore.clearData(),
        answersStore.clearData()
      ]);
      
      setSystemState(prev => ({
        ...prev,
        hasLocalData: false,
        lastDataUpdate: 0,
        isDataStale: false
      }));
      
      console.log(`✅ [useOfflineSystem] Dados locais limpos`);
    } catch (error) {
      console.error(`❌ [useOfflineSystem] Erro ao limpar dados:`, error);
    }
  }, [formStore, answersStore]);

  // ===== SINCRONIZAÇÃO AUTOMÁTICA =====

  // Sincronizar quando voltar online
  useEffect(() => {
    if (connectivity.isOnline && outboxSync.pendingCount > 0) {
      console.log(`🌐 [useOfflineSystem] Conectividade restaurada, sincronizando...`);
      syncNow();
    }
  }, [connectivity.isOnline, outboxSync.pendingCount, syncNow]);

  // Atualizar estado unificado
  useEffect(() => {
    setSystemState(prev => ({
      ...prev,
      isOnline: connectivity.isOnline,
      connectionType: connectivity.connectionType,
      isSyncing: outboxSync.isProcessing,
      pendingItems: outboxSync.pendingCount,
      errorItems: outboxSync.errorCount,
      lastSyncTime: outboxSync.lastSyncTime,
      isReady: connectivity.isOnline && formStore.hasData,
      hasErrors: outboxSync.errorCount > 0 || formStore.error !== null || answersStore.error !== null
    }));
  }, [
    connectivity.isOnline,
    connectivity.connectionType,
    outboxSync.isProcessing,
    outboxSync.pendingCount,
    outboxSync.errorCount,
    outboxSync.lastSyncTime,
    formStore.hasData,
    formStore.error,
    answersStore.error
  ]);

  // ===== INICIALIZAÇÃO =====

  useEffect(() => {
    // Carregar dados iniciais
    loadData();
    
    // Inicializar serviço de sincronização se necessário
    if (!syncService.isCurrentlyProcessing()) {
      syncService.initialize().catch(console.error);
    }
  }, [loadData]);

  // ===== RETORNO DO HOOK =====

  return {
    // Estado unificado
    systemState,
    
    // Dados
    formData: formStore.data,
    answersData: answersStore.data,
    
    // Estados individuais
    isLoading: formStore.isLoading || answersStore.isLoading,
    error: formStore.error || answersStore.error,
    
    // Funções principais
    loadData,
    saveAnswer,
    syncNow,
    clearLocalData,
    
    // Funções do outbox
    enqueue: outboxSync.enqueue,
    forceProcess: outboxSync.forceProcess,
    retryErrors: outboxSync.retryErrors,
    
    // Utilitários
    canSync: connectivity.isOnline && !outboxSync.isProcessing,
    hasPendingChanges: outboxSync.pendingCount > 0,
    needsSync: formStore.isDirty || answersStore.isDirty || outboxSync.pendingCount > 0
  };
}

// ===== HOOKS ESPECIALIZADOS =====

// Hook para formulário de ordem
export function useFormularioOrdemOffline(orderServiceId: number) {
  return useOfflineSystem({
    orderServiceId,
    formType: 'formulario_ordem',
    enableAutoSync: true,
    syncInterval: 30000
  });
}

// Hook para comissionamento
export function useComissionamentoOffline(orderServiceId: number) {
  return useOfflineSystem({
    orderServiceId,
    formType: 'comissionamento',
    enableAutoSync: true,
    syncInterval: 30000
  });
}

// Hook para procedimento
export function useProcedimentoOffline(orderServiceId: number) {
  return useOfflineSystem({
    orderServiceId,
    formType: 'procedimento',
    enableAutoSync: true,
    syncInterval: 30000
  });
}

// Hook para sincronização manual
export function useManualOfflineSystem(orderServiceId: number, formType: string) {
  return useOfflineSystem({
    orderServiceId,
    formType: formType as any,
    enableAutoSync: false,
    syncInterval: 0
  });
}
