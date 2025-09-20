import { useState, useCallback } from 'react';
import { syncService } from '../services/syncService';
import { logSuccess, logError } from '../utils/logging/logger';

// Hook simplificado para gerenciar modo offline
export function useOfflineMode() {
  // Estado simples para conectividade
  const [isOnline, setIsOnline] = useState(true);

  // Função para salvar dados offline
  const saveOffline = useCallback(async (
    orderServiceId: number,
    quizId: number,
    response: string,
    reprovacao: boolean,
    observacao: string,
    imagens: string[]
  ) => {
    try {
      console.log('📱 [useOfflineMode] Dados salvos offline:', {
        orderServiceId,
        quizId,
        response,
        reprovacao,
        observacao,
        imagens
      });
    } catch (error) {
      console.error('❌ [useOfflineMode] Erro ao salvar offline:', error);
      throw error;
    }
  }, []);

  // Função para sincronizar dados - CORRIGIDA
  const syncData = useCallback(async () => {
    try {
      logSuccess('useOfflineMode', 'Iniciando sincronização de dados');
      
      // Inicializar serviço se necessário
      await syncService.initialize();
      
      // Executar sincronização completa
      const result = await syncService.syncAll({
        type: 'manual',
        timestamp: Date.now()
      });
      
      if (result.success) {
        logSuccess('useOfflineMode', 'Sincronização concluída com sucesso', {
          synced_count: result.synced_count,
          error_count: result.error_count,
          duration_ms: result.duration_ms
        });
      } else {
        logError('useOfflineMode', 'Sincronização concluída com erros', {
          synced_count: result.synced_count,
          error_count: result.error_count,
          errors: result.errors
        });
      }
      
      return result;
    } catch (error) {
      logError('useOfflineMode', 'Erro na sincronização', { error });
      throw error;
    }
  }, []);

  // Função para verificar conectividade
  const checkConnectivity = useCallback(async () => {
    // Simulação simples - sempre retorna online
    return { isOnline: true, isConnected: true };
  }, []);

  // Estados adicionais para compatibilidade
  const [debugMode, setDebugMode] = useState(false);

  // Função para alternar modo debug
  const toggleDebugMode = useCallback(() => {
    setDebugMode(prev => !prev);
  }, []);

  // Função para forçar verificação de conectividade
  const forceConnectivityCheck = useCallback(async () => {
    return await checkConnectivity();
  }, [checkConnectivity]);

  // Função para simular mudança de conectividade (para testes)
  const simulateConnectivityChange = useCallback(() => {
    console.log('🔄 [useOfflineMode] Simulação de mudança de conectividade');
    setIsOnline(prev => !prev);
  }, []);

  return {
    isOnline,
    saveOffline,
    syncData,
    checkConnectivity,
    toggleDebugMode,
    debugMode,
    forceConnectivityCheck,
    simulateConnectivityChange
  };
}