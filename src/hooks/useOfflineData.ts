import { useState, useEffect, useCallback } from 'react';
import { OfflineDownloadService, CompleteOSData } from '../services/offlineDownloadService';
import { logProcess, logError, logSuccess } from '../utils/logging/logger';

export interface OfflineDataStatus {
  isAvailable: boolean;
  isLoading: boolean;
  data: CompleteOSData | null;
  error: string | null;
}

export const useOfflineData = (orderServiceId: number) => {
  const [status, setStatus] = useState<OfflineDataStatus>({
    isAvailable: false,
    isLoading: true,
    data: null,
    error: null
  });

  const loadOfflineData = useCallback(async () => {
    try {
      setStatus(prev => ({ ...prev, isLoading: true, error: null }));
      
      logProcess('useOfflineData', 'Verificando dados offline', { orderServiceId });
      
      // Verificar se a OS foi baixada
      const isDownloaded = await OfflineDownloadService.isOSDownloaded(orderServiceId);
      
      if (!isDownloaded) {
        setStatus({
          isAvailable: false,
          isLoading: false,
          data: null,
          error: null
        });
        logProcess('useOfflineData', 'OS não foi baixada', { orderServiceId });
        return;
      }

      // Carregar dados completos
      const completeData = await OfflineDownloadService.loadCompleteOSData(orderServiceId);
      
      if (completeData) {
        setStatus({
          isAvailable: true,
          isLoading: false,
          data: completeData,
          error: null
        });
        logSuccess('useOfflineData', 'Dados offline carregados', { 
          orderServiceId,
          hasOrderDetails: !!completeData.orderDetails,
          hasQuizData: !!completeData.quizData,
          hasProcedimentoQuestions: !!completeData.procedimentoQuestions,
          hasComissionamentoQuestions: !!completeData.comissionamentoQuestions,
          hasSavedResponses: !!completeData.savedResponses,
          hasComissionamentoResponses: !!completeData.comissionamentoResponses
        });
      } else {
        setStatus({
          isAvailable: false,
          isLoading: false,
          data: null,
          error: 'Dados offline não encontrados'
        });
        logError('useOfflineData', 'Dados offline não encontrados', { orderServiceId });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      setStatus({
        isAvailable: false,
        isLoading: false,
        data: null,
        error: errorMessage
      });
      logError('useOfflineData', 'Erro ao carregar dados offline', { orderServiceId, error: errorMessage });
    }
  }, [orderServiceId]);

  // Carregar dados na inicialização
  useEffect(() => {
    loadOfflineData();
  }, [loadOfflineData]);

  return {
    ...status,
    reload: loadOfflineData
  };
};
