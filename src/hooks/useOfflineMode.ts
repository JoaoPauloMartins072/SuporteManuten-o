// VERSÃO TEMPORÁRIA - Sem dependências externas
// TODO: Implementar com @react-native-community/netinfo após instalação

import { useState, useEffect, useCallback } from 'react';
import { offlineDatabase } from '../services/offlineDatabase';
import { offlineImageService } from '../services/offlineImageService';
import { syncService } from '../services/syncService';
import { connectivityService } from '../services/connectivityService';
import { logNetwork, logCache, logQueue, logError } from '../utils/logging/logger';

export const useOfflineMode = () => {
  const [isOnline, setIsOnline] = useState<boolean>(true);

  const checkNetworkStatus = useCallback(async () => {
    try {
      const online = await connectivityService.checkConnectivityQuick();
      setIsOnline(online);
      return online;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('useOfflineMode', 'Erro ao verificar rede', { error: errorMessage });
      setIsOnline(false);
      return false;
    }
  }, []);

  const checkPendingItems = useCallback(async () => {
    try {
      const hasData = await offlineDatabase.hasOfflineData();
      return hasData;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('useOfflineMode', 'Erro ao verificar itens pendentes', { error: errorMessage });
      return false;
    }
  }, []);

  // Função para salvar imagens offline
  const saveImagesOffline = useCallback(async (
    imagens: string[],
    orderServiceId: number,
    quizId: number
  ) => {
    if (imagens.length === 0) return;
    
    for (const imageUri of imagens) {
      await offlineImageService.saveImageOffline(imageUri, orderServiceId, quizId);
    }
  }, []);

  const saveOffline = useCallback(async (
    orderServiceId: number,
    quizId: number,
    response: string,
    reprovacao: boolean = false,
    observacao: string = '',
    imagens: string[] = []
  ) => {
    try {
      // Salvar dados do formulário
      const formDataId = await offlineDatabase.saveFormData({
        orderServiceId,
        quizId,
        response,
        reprovacao,
        observacao,
        imagens: []
      });

      // Salvar imagens separadamente se houver
      await saveImagesOffline(imagens, orderServiceId, quizId);

      // Atualizar status de itens pendentes
      await checkPendingItems();
      
      logCache('salvo', `form_${orderServiceId}_${quizId}`, { 
        orderServiceId, 
        quizId, 
        response,
        imagensCount: imagens.length 
      });
      
      return formDataId;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('useOfflineMode', 'Erro ao salvar offline', { 
        orderServiceId, 
        quizId, 
        error: errorMessage 
      });
      throw error;
    }
  }, [checkPendingItems, saveImagesOffline]);

  const syncData = useCallback(async () => {
    try {
      logQueue('sincronização', 'iniciada', 'processando');
      
      // Verificar se o SyncService está inicializado
      if (!syncService.isInitialized) {
        console.log('🔄 [SYNC] Inicializando SyncService...');
        await syncService.initialize();
      }
      
      await syncService.syncAll({ type: 'manual', timestamp: Date.now() });
      await checkPendingItems();
      logQueue('sincronização', 'concluída', 'sucesso');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('useOfflineMode', 'Erro ao sincronizar dados', { error: errorMessage });
      throw error;
    }
  }, [checkPendingItems]);

  // Função para inicializar o modo offline
  const initializeOfflineMode = useCallback(async () => {
    try {
      await offlineDatabase.initDatabase();
      await checkNetworkStatus();
      await checkPendingItems();
      logCache('inicializado', 'offline_mode', { status: 'sucesso' });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('useOfflineMode', 'Erro ao inicializar modo offline', { error: errorMessage });
    }
  }, [checkNetworkStatus, checkPendingItems]);

  // Função para configurar listeners de conectividade
  const setupConnectivityListeners = useCallback((isMounted: boolean) => {
    // Verificar conectividade a cada 30 segundos
    const connectivityInterval = setInterval(async () => {
      if (isMounted) {
        await checkNetworkStatus();
      }
    }, 30000);

    // Configurar listeners para mudanças de conectividade
    const removeConnectivityListener = connectivityService.addListener((status) => {
      if (isMounted) {
        const wasOnline = isOnline;
        setIsOnline(status.isOnline);
        
        // Log apenas quando mudar o status
        if (wasOnline !== status.isOnline) {
          if (status.isOnline) {
            logNetwork('online', 'conectividade restaurada');
            // Tentar sincronizar quando voltar online
            syncData().catch(console.error);
          } else {
            logNetwork('offline', 'conectividade perdida');
          }
        }
      }
    });

    return { connectivityInterval, removeConnectivityListener };
  }, [isOnline, checkNetworkStatus, syncData]);

  useEffect(() => {
    let isMounted = true;

    // Inicializar modo offline
    initializeOfflineMode();

    // Configurar listeners
    const { connectivityInterval, removeConnectivityListener } = setupConnectivityListeners(isMounted);

    return () => {
      isMounted = false;
      clearInterval(connectivityInterval);
      removeConnectivityListener();
    };
  }, [initializeOfflineMode, setupConnectivityListeners]);

  return {
    isOnline,
    saveOffline,
    syncData,
    checkNetworkStatus,
    checkPendingItems
  };
};
