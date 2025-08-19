// VERSÃO TEMPORÁRIA - Sem dependências externas
// TODO: Implementar com @react-native-community/netinfo após instalação

import { useState, useEffect, useCallback } from 'react';
import { offlineDatabase } from '../services/offlineDatabase';
import { offlineImageService } from '../services/offlineImageService';
import { syncService } from '../services/syncService';
import { connectivityService } from '../services/connectivityService';
import { syncOfflineAuthData } from '../services/authService';
import { shouldLogSubCategory } from '../config/loggingConfig';

export const useOfflineMode = () => {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [hasPendingItems, setHasPendingItems] = useState<boolean>(false);
  const [debugMode, setDebugMode] = useState<boolean>(true);

  // Sistema de logging detalhado
  const log = useCallback((message: string, data?: any, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    if (!debugMode || !shouldLogSubCategory('offline', 'hook')) return;
    
    const timestamp = new Date().toISOString();
    const prefix = `[useOfflineMode] [${timestamp}]`;
    
    switch (type) {
      case 'success':
        console.log(`✅ ${prefix} ${message}`, data || '');
        break;
      case 'warning':
        console.warn(`⚠️ ${prefix} ${message}`, data || '');
        break;
      case 'error':
        console.error(`❌ ${prefix} ${message}`, data || '');
        break;
      default:
        console.log(`ℹ️ ${prefix} ${message}`, data || '');
    }
  }, [debugMode]);

  // Verificar status da rede
  const checkNetworkStatus = useCallback(async () => {
    try {
      log('🔍 Verificando status da rede', {
        timestamp: new Date().toISOString()
      });

      // Usar o serviço de conectividade
      const online = await connectivityService.checkConnectivityQuick();
      setIsOnline(online);
      
      log('📡 Status da rede verificado', {
        isOnline: online,
        timestamp: new Date().toISOString()
      }, 'success');

      return online;
    } catch (error) {
      log('❌ Erro ao verificar status da rede', {
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
      return false;
    }
  }, [log]);

  // Verificar itens pendentes
  const checkPendingItems = useCallback(async () => {
    try {
      log('📋 Verificando itens pendentes', {
        timestamp: new Date().toISOString()
      });

      const pendingCount = await offlineDatabase.getUnsyncedData().then(data => data.length);
      const hasPending = pendingCount > 0;
      
      setHasPendingItems(hasPending);
      
      log('📊 Itens pendentes verificados', {
        pendingCount,
        hasPending,
        timestamp: new Date().toISOString()
      }, 'success');

      return hasPending;
    } catch (error) {
      log('❌ Erro ao verificar itens pendentes', {
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
      return false;
    }
  }, [log]);

  // Salvar dados offline
  const saveOffline = useCallback(async (
    orderServiceId: number,
    quizId: number,
    response: string,
    reprovacao: boolean,
    observacao: string,
    imageUris: string[]
  ): Promise<boolean> => {
    try {
      log('💾 Salvando dados offline', {
        orderServiceId,
        quizId,
        response,
        reprovacao,
        observacao,
        imageCount: imageUris.length,
        timestamp: new Date().toISOString()
      });

      // Salvar dados do formulário
      const formDataId = await offlineDatabase.saveFormData({
        orderServiceId,
        quizId,
        response,
        reprovacao,
        observacao,
        imagens: imageUris
      });

      log('📝 Dados do formulário salvos offline', {
        formDataId,
        timestamp: new Date().toISOString()
      }, 'success');

      // Salvar imagens se houver
      if (imageUris.length > 0) {
        log('🖼️ Salvando imagens offline', {
          imageCount: imageUris.length,
          formDataId,
          timestamp: new Date().toISOString()
        });

        for (const imageUri of imageUris) {
          try {
            const localPath = await offlineImageService.saveImageOffline(imageUri, orderServiceId, quizId);
            await offlineDatabase.saveImage({
              formDataId,
              originalUri: imageUri,
              localPath
            });
            
            log('🖼️ Imagem salva offline', {
              originalUri: imageUri,
              localPath,
              formDataId,
              timestamp: new Date().toISOString()
            }, 'success');
          } catch (imageError) {
            log('⚠️ Erro ao salvar imagem offline', {
              imageUri,
              error: imageError instanceof Error ? imageError.message : String(imageError),
              formDataId,
              timestamp: new Date().toISOString()
            }, 'warning');
          }
        }
      }

      // Atualizar status de itens pendentes
      await checkPendingItems();
      
      log('✅ Dados salvos offline com sucesso', {
        formDataId,
        totalImages: imageUris.length,
        timestamp: new Date().toISOString()
      }, 'success');

      return true;
    } catch (error) {
      log('❌ Erro ao salvar dados offline', {
        error: error instanceof Error ? error.message : String(error),
        orderServiceId,
        quizId,
        timestamp: new Date().toISOString()
      }, 'error');
      return false;
    }
  }, [log, checkPendingItems]);

  // Tentar sincronizar dados
  const syncData = useCallback(async (): Promise<boolean> => {
    try {
      log('🔄 Iniciando sincronização de dados', {
        timestamp: new Date().toISOString()
      });

      // Primeiro sincronizar dados de autenticação
      if (isOnline) {
        log('🔐 Sincronizando dados de autenticação', { timestamp: new Date().toISOString() });
        await syncOfflineAuthData();
      }

      // Depois sincronizar dados de formulários
      const success = await syncService.syncOfflineData();
      
      if (success) {
        await checkPendingItems();
        log('✅ Sincronização concluída com sucesso', {
          timestamp: new Date().toISOString()
        }, 'success');
      } else {
        log('❌ Sincronização falhou', {
          timestamp: new Date().toISOString()
        }, 'error');
      }

      return success;
    } catch (error) {
      log('❌ Erro durante sincronização', {
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
      return false;
    }
  }, [log, checkPendingItems, isOnline]);

  // Inicializar serviços offline
  const initializeOfflineServices = useCallback(async () => {
    try {
      log('🔧 Inicializando serviços offline', {
        timestamp: new Date().toISOString()
      });

      // Verificar status inicial
      await checkNetworkStatus();
      await checkPendingItems();

      log('✅ Serviços offline inicializados com sucesso', {
        isOnline,
        hasPendingItems,
        timestamp: new Date().toISOString()
      }, 'success');
    } catch (error) {
      log('❌ Erro ao inicializar serviços offline', {
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
    }
  }, [log, checkNetworkStatus, checkPendingItems, isOnline, hasPendingItems]);

  // Listener de mudança de rede
  useEffect(() => {
    log('🚀 Hook useOfflineMode montado', {
      timestamp: new Date().toISOString()
    });

    initializeOfflineServices();

    // Adicionar listener para mudanças de conectividade
    const removeConnectivityListener = connectivityService.addListener((status) => {
      log('🔄 Status de conectividade alterado', {
        oldStatus: { isOnline },
        newStatus: status,
        timestamp: new Date().toISOString()
      });

      setIsOnline(status.isOnline);

      // Se voltou a ficar online, tentar sincronizar
      if (status.isOnline && hasPendingItems) {
        log('🌐 Conexão restaurada, tentando sincronizar dados pendentes', {
          timestamp: new Date().toISOString()
        });

        // Aguardar um pouco antes de sincronizar para garantir estabilidade
        setTimeout(() => {
          syncData();
        }, 2000);
      }
    });

    // Verificação periódica de status
    const interval = setInterval(() => {
      checkNetworkStatus();
      checkPendingItems();
    }, 30000); // 30 segundos

    return () => {
      log('🛑 Hook useOfflineMode desmontado', {
        timestamp: new Date().toISOString()
      });
      
      removeConnectivityListener();
      clearInterval(interval);
    };
  }, [initializeOfflineServices, checkNetworkStatus, checkPendingItems, log, hasPendingItems, syncData]);

  // Verificar status periodicamente
  useEffect(() => {
    const interval = setInterval(() => {
      checkPendingItems();
    }, 30000); // A cada 30 segundos

    return () => clearInterval(interval);
  }, [checkPendingItems]);

  // Método para ativar/desativar modo debug
  const toggleDebugMode = useCallback(() => {
    const newDebugMode = !debugMode;
    setDebugMode(newDebugMode);
    
    log(`🔧 Modo debug ${newDebugMode ? 'ativado' : 'desativado'}`, {
      debugMode: newDebugMode,
      timestamp: new Date().toISOString()
    });
  }, [debugMode, log]);

  // Método para obter informações de debug
  const getDebugInfo = useCallback(async () => {
    try {
      const offlineDbDebug = await offlineDatabase.getDebugInfo();
      const offlineImageDebug = await offlineImageService.getDebugInfo();
      const syncDebug = syncService.getDebugInfo();
      const connectivityDebug = connectivityService.getDebugInfo();

      const debugInfo = {
        isOnline,
        hasPendingItems,
        debugMode,
        offlineDatabase: offlineDbDebug,
        offlineImages: offlineImageDebug,
        sync: syncDebug,
        connectivity: connectivityDebug,
        timestamp: new Date().toISOString()
      };

      log('🔍 Informações de debug solicitadas', {
        debugInfo,
        timestamp: new Date().toISOString()
      });

      return debugInfo;
    } catch (error) {
      log('❌ Erro ao obter informações de debug', {
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
      
      return null;
    }
  }, [isOnline, hasPendingItems, debugMode, log]);

  // Forçar verificação de conectividade
  const forceConnectivityCheck = useCallback(async () => {
    log('🚀 Forçando verificação de conectividade', { timestamp: new Date().toISOString() });
    return await connectivityService.forceCheck();
  }, [log]);

  // Simular mudança de status (útil para testes)
  const simulateConnectivityChange = useCallback((online: boolean) => {
    log('🧪 Simulando mudança de conectividade', { 
      online,
      timestamp: new Date().toISOString()
    });
    
    connectivityService.simulateStatusChange(online);
  }, [log]);

  return {
    isOnline,
    hasPendingItems,
    saveOffline,
    syncData,
    checkNetworkStatus,
    checkPendingItems,
    toggleDebugMode,
    getDebugInfo,
    debugMode,
    forceConnectivityCheck,
    simulateConnectivityChange
  };
};
