// VERSÃO TEMPORÁRIA - Sem dependências externas
// TODO: Implementar com @react-native-community/netinfo após instalação

import { useState, useEffect, useCallback } from 'react';
import { offlineDatabase } from '../services/offlineDatabase';
import { offlineImageService } from '../services/offlineImageService';
import { syncService } from '../services/syncService';
import { connectivityService } from '../services/connectivityService';

export const useOfflineMode = () => {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [hasPendingItems, setHasPendingItems] = useState<boolean>(false);

  console.log('[useOfflineMode] Hook inicializado');

  const checkNetworkStatus = useCallback(async () => {
    try {
      console.log('[useOfflineMode] Verificando status da rede...');
      const online = await connectivityService.checkConnectivityQuick();
      console.log('[useOfflineMode] Status da rede:', online);
      setIsOnline(online);
      return online;
    } catch (error) {
      console.error('[useOfflineMode] Erro ao verificar rede:', error);
      setIsOnline(false);
      return false;
    }
  }, []);

  const checkPendingItems = useCallback(async () => {
    try {
      console.log('[useOfflineMode] Verificando itens pendentes...');
      const hasData = await offlineDatabase.hasOfflineData();
      console.log('[useOfflineMode] Itens pendentes:', hasData);
      setHasPendingItems(hasData);
      return hasData;
    } catch (error) {
      console.error('[useOfflineMode] Erro ao verificar itens pendentes:', error);
      setHasPendingItems(false);
      return false;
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
      if (imagens.length > 0) {
        for (const imageUri of imagens) {
          await offlineImageService.saveImageOffline(imageUri, orderServiceId, quizId);
        }
      }

      // Atualizar status de itens pendentes
      await checkPendingItems();
      
      return formDataId;
    } catch (error) {
      console.error('Erro ao salvar offline:', error);
      throw error;
    }
  }, [checkPendingItems]);

  const syncData = useCallback(async () => {
    try {
      await syncService.syncOfflineData();
      await checkPendingItems();
    } catch (error) {
      console.error('Erro ao sincronizar dados:', error);
      throw error;
    }
  }, [checkPendingItems]);

  useEffect(() => {
    let isMounted = true;
    console.log('[useOfflineMode] useEffect executado');

    const initializeOfflineMode = async () => {
      try {
        console.log('[useOfflineMode] Inicializando modo offline...');
        await offlineDatabase.initDatabase();
        await checkNetworkStatus();
        await checkPendingItems();
        console.log('[useOfflineMode] Modo offline inicializado com sucesso');
      } catch (error) {
        console.error('[useOfflineMode] Erro ao inicializar modo offline:', error);
      }
    };

    initializeOfflineMode();

    // Verificar conectividade a cada 5 segundos para mobile
    const connectivityInterval = setInterval(async () => {
      if (isMounted) {
        await checkNetworkStatus();
      }
    }, 5000);

    // Configurar listeners para mudanças de conectividade
    const removeConnectivityListener = connectivityService.addListener((status) => {
      if (isMounted) {
        console.log('[useOfflineMode] Status de conectividade mudou:', status);
        setIsOnline(status.isOnline);
        if (status.isOnline) {
          // Tentar sincronizar quando voltar online
          syncData().catch(console.error);
        }
      }
    });

    return () => {
      console.log('[useOfflineMode] Cleanup do useEffect');
      isMounted = false;
      clearInterval(connectivityInterval);
      removeConnectivityListener();
    };
  }, [checkNetworkStatus, checkPendingItems, syncData]);

  console.log('[useOfflineMode] Retornando valores:', { isOnline, hasPendingItems });

  return {
    isOnline,
    hasPendingItems,
    saveOffline,
    syncData,
    checkNetworkStatus,
    checkPendingItems
  };
};
