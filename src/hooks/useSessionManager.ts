import { useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { sessionManager } from '../services/sessionManager';
import { shouldLogSubCategory } from '../config/loggingConfig';

export const useSessionManager = () => {
  const appState = useRef(AppState.currentState);
  const activityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const sessionCheckIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Sistema de logging
  const log = (message: string, data?: any, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    if (!shouldLogSubCategory('auth', 'session')) return;
    
    const timestamp = new Date().toISOString();
    const prefix = `[useSessionManager] [${timestamp}]`;
    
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
  };

  // Atualizar atividade do usuário
  const updateActivity = useCallback(async () => {
    try {
      await sessionManager.updateActivity();
      log('📱 Atividade do usuário atualizada', { timestamp: new Date().toISOString() });
    } catch (error) {
      log('❌ Erro ao atualizar atividade', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
    }
  }, []);

  // Verificar validade da sessão
  const checkSessionValidity = useCallback(async () => {
    try {
      const isValid = await sessionManager.isSessionValid();
      
      if (!isValid) {
        log('❌ Sessão inválida detectada', { timestamp: new Date().toISOString() }, 'warning');
        // Aqui você pode implementar logout automático ou notificação
        return false;
      }
      
      log('✅ Sessão válida', { timestamp: new Date().toISOString() });
      return true;
    } catch (error) {
      log('❌ Erro ao verificar validade da sessão', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
      return false;
    }
  }, []);

  // Estender sessão
  const extendSession = useCallback(async () => {
    try {
      await sessionManager.extendSession();
      log('🔄 Sessão estendida com sucesso', { timestamp: new Date().toISOString() }, 'success');
    } catch (error) {
      log('❌ Erro ao estender sessão', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
    }
  }, []);

  // Configurar sessão
  const configureSession = useCallback(async (config: {
    maxIdleTime?: number;
    sessionTimeout?: number;
    autoRefreshInterval?: number;
  }) => {
    try {
      await sessionManager.configureSession(config);
      log('⚙️ Configuração da sessão atualizada', { config, timestamp: new Date().toISOString() }, 'success');
    } catch (error) {
      log('❌ Erro ao configurar sessão', { 
        error: error instanceof Error ? error.message : String(error),
        config,
        timestamp: new Date().toISOString()
      }, 'error');
    }
  }, []);

  // Obter informações da sessão
  const getSessionInfo = useCallback(async () => {
    try {
      const info = await sessionManager.getSessionInfo();
      log('🔍 Informações da sessão obtidas', { timestamp: new Date().toISOString() });
      return info;
    } catch (error) {
      log('❌ Erro ao obter informações da sessão', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
      return null;
    }
  }, []);

  // Limpar sessão
  const clearSession = useCallback(async () => {
    try {
      await sessionManager.clearSession();
      log('🗑️ Sessão limpa com sucesso', { timestamp: new Date().toISOString() }, 'success');
    } catch (error) {
      log('❌ Erro ao limpar sessão', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
    }
  }, []);

  // Handler para mudanças no estado do app
  const handleAppStateChange = useCallback((nextAppState: AppStateStatus) => {
    log('🔄 Mudança no estado do app', { 
      previousState: appState.current,
      newState: nextAppState,
      timestamp: new Date().toISOString()
    });

    if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
      // App voltou ao foco
      log('📱 App voltou ao foco, atualizando atividade', { timestamp: new Date().toISOString() });
      updateActivity();
      
      // Verificar validade da sessão
      checkSessionValidity();
    } else if (nextAppState.match(/inactive|background/)) {
      // App foi para background
      log('📱 App foi para background', { timestamp: new Date().toISOString() });
      updateActivity();
    }

    appState.current = nextAppState;
  }, [updateActivity, checkSessionValidity]);

  // Inicializar sessão
  const initializeSession = useCallback(async () => {
    try {
      await sessionManager.initializeSession();
      log('🚀 Sessão inicializada com sucesso', { timestamp: new Date().toISOString() }, 'success');
    } catch (error) {
      log('❌ Erro ao inicializar sessão', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
    }
  }, []);

  useEffect(() => {
    log('🔧 Hook useSessionManager inicializado', { timestamp: new Date().toISOString() });

    // Inicializar sessão
    initializeSession();

    // Adicionar listener para mudanças no estado do app
    const subscription = AppState.addEventListener('change', handleAppStateChange);

    // Configurar verificação periódica da sessão
    sessionCheckIntervalRef.current = setInterval(() => {
      checkSessionValidity();
    }, 5 * 60 * 1000); // Verificar a cada 5 minutos

    // Configurar atualização de atividade
    const resetActivityTimeout = () => {
      if (activityTimeoutRef.current) {
        clearTimeout(activityTimeoutRef.current);
      }
      
      activityTimeoutRef.current = setTimeout(() => {
        updateActivity();
      }, 2 * 60 * 1000); // Atualizar atividade a cada 2 minutos
    };

    // Atualizar atividade em eventos de toque
    const handleTouch = () => {
      resetActivityTimeout();
    };

    // Adicionar listener para eventos de toque (simulado com AppState)
    resetActivityTimeout();

    // Cleanup
    return () => {
      log('🧹 Limpando useSessionManager', { timestamp: new Date().toISOString() });
      
      subscription?.remove();
      
      if (sessionCheckIntervalRef.current) {
        clearInterval(sessionCheckIntervalRef.current);
      }
      
      if (activityTimeoutRef.current) {
        clearTimeout(activityTimeoutRef.current);
      }
    };
  }, [handleAppStateChange, checkSessionValidity, updateActivity, initializeSession]);

  return {
    updateActivity,
    checkSessionValidity,
    extendSession,
    configureSession,
    getSessionInfo,
    clearSession,
    initializeSession
  };
};
