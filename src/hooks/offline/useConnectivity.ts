import { useState, useEffect, useCallback, useRef } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

// Estados de conectividade
export interface ConnectivityState {
  isOnline: boolean;
  isConnected: boolean;
  connectionType: 'wifi' | 'cellular' | 'none' | 'unknown';
  lastCheck: number;
  isChecking: boolean;
}

// Configuração do hook
export interface UseConnectivityConfig {
  pingTimeout?: number; // timeout para ping em ms
  pingUrl?: string; // URL para teste de conectividade
  checkInterval?: number; // intervalo entre verificações em ms
  enablePing?: boolean; // se deve fazer ping além do NetInfo
}

// Hook principal para detecção de conectividade
export function useConnectivity(config: UseConnectivityConfig = {}) {
  const {
    pingTimeout = 2500,
    pingUrl = 'https://www.cloudflare.com/cdn-cgi/trace',
    checkInterval = 10000, // 10 segundos
    enablePing = true
  } = config;

  // Estados
  const [connectivityState, setConnectivityState] = useState<ConnectivityState>({
    isOnline: true,
    isConnected: true,
    connectionType: 'unknown',
    lastCheck: Date.now(),
    isChecking: false
  });

  // Refs para controle
  const isMounted = useRef(true);
  const checkIntervalRef = useRef<NodeJS.Timeout>();
  const pingAbortController = useRef<AbortController>();

  // Função para fazer ping leve
  const performPing = useCallback(async (): Promise<boolean> => {
    if (!enablePing) return true;

    try {
      // Criar novo AbortController para este ping
      if (pingAbortController.current) {
        pingAbortController.current.abort();
      }
      pingAbortController.current = new AbortController();

      // Timeout para abortar o ping
      const timeoutId = setTimeout(() => {
        pingAbortController.current?.abort();
      }, pingTimeout);

      try {
        const response = await fetch(pingUrl, {
          method: 'HEAD',
          signal: pingAbortController.current.signal,
          mode: 'no-cors'
        });

        clearTimeout(timeoutId);
        return response.ok || response.status === 0; // status 0 para no-cors
      } catch (error) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
          console.log('🔌 [useConnectivity] Ping abortado por timeout');
        } else {
          console.log('🔌 [useConnectivity] Ping falhou:', error.message);
        }
        return false;
      }
    } catch (error) {
      console.error('🔌 [useConnectivity] Erro no ping:', error);
      return false;
    }
  }, [pingTimeout, pingUrl, enablePing]);

  // Função para verificar conectividade completa
  const checkConnectivity = useCallback(async (): Promise<ConnectivityState> => {
    if (connectivityState.isChecking) {
      return connectivityState;
    }

    setConnectivityState(prev => ({ ...prev, isChecking: true }));

    try {
      // 1. Verificar NetInfo primeiro (mais rápido)
      const netInfo = await NetInfo.fetch();
      
      let isOnline = netInfo.isConnected && netInfo.isInternetReachable;
      let connectionType: 'wifi' | 'cellular' | 'none' | 'unknown' = 'unknown';

      if (netInfo.type === 'wifi') {
        connectionType = 'wifi';
      } else if (netInfo.type === 'cellular') {
        connectionType = 'cellular';
      } else if (!netInfo.isConnected) {
        connectionType = 'none';
      }

      // 2. Se NetInfo indica conectado, fazer ping para confirmar
      if (isOnline && enablePing) {
        const pingResult = await performPing();
        isOnline = pingResult;
        
        if (!pingResult) {
          console.log('🔌 [useConnectivity] NetInfo indica online, mas ping falhou');
        }
      }

      const newState: ConnectivityState = {
        isOnline,
        isConnected: netInfo.isConnected,
        connectionType,
        lastCheck: Date.now(),
        isChecking: false
      };

      setConnectivityState(newState);
      
      console.log('🔌 [useConnectivity] Status atualizado:', {
        isOnline: newState.isOnline,
        connectionType: newState.connectionType,
        timestamp: new Date().toISOString()
      });
      
      // Console.log personalizado para debug em produção - mudança de status de rede
      console.log('🌐 [NETWORK STATUS] Mudança de status de rede:', {
        status: newState.isOnline ? 'on' : 'off',
        connectionType: newState.connectionType,
        timestamp: new Date().toISOString()
      });

      return newState;

    } catch (error) {
      console.error('🔌 [useConnectivity] Erro ao verificar conectividade:', error);
      
      const errorState: ConnectivityState = {
        isOnline: false,
        isConnected: false,
        connectionType: 'none',
        lastCheck: Date.now(),
        isChecking: false
      };

      setConnectivityState(errorState);
      return errorState;
    }
  }, [connectivityState.isChecking, enablePing, performPing]);

  // Função para forçar verificação
  const forceCheck = useCallback(async () => {
    console.log('🔌 [useConnectivity] Forçando verificação de conectividade');
    return await checkConnectivity();
  }, [checkConnectivity]);

  // Listener para mudanças do NetInfo
  const handleNetInfoChange = useCallback((state: NetInfoState) => {
    if (!isMounted.current) return;

    console.log('🔌 [useConnectivity] Mudança detectada no NetInfo:', {
      isConnected: state.isConnected,
      isInternetReachable: state.isInternetReachable,
      type: state.type
    });

    // Se houve mudança significativa, verificar novamente
    if (state.isConnected !== connectivityState.isConnected || 
        state.isInternetReachable !== connectivityState.isOnline) {
      checkConnectivity();
    }
  }, [connectivityState.isConnected, connectivityState.isOnline, checkConnectivity]);

  // Inicialização e verificação periódica
  useEffect(() => {
    isMounted.current = true;

    // Verificação inicial
    checkConnectivity();

    // Configurar listener do NetInfo
    const unsubscribe = NetInfo.addEventListener(handleNetInfoChange);

    // Verificação periódica
    checkIntervalRef.current = setInterval(() => {
      if (isMounted.current) {
        checkConnectivity();
      }
    }, checkInterval);

    return () => {
      isMounted.current = false;
      unsubscribe();
      
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
      
      if (pingAbortController.current) {
        pingAbortController.current.abort();
      }
    };
  }, [checkConnectivity, handleNetInfoChange, checkInterval]);

  // Retorno do hook
  return {
    // Estados
    ...connectivityState,
    
    // Funções
    checkConnectivity,
    forceCheck,
    
    // Utilitários
    isOnline: connectivityState.isOnline,
    isConnected: connectivityState.isConnected,
    connectionType: connectivityState.connectionType
  };
}

// Hook simplificado para uso básico
export function useIsOnline() {
  const { isOnline } = useConnectivity();
  return isOnline;
}

// Hook para mudanças de conectividade
export function useConnectivityChange(callback: (state: ConnectivityState) => void) {
  const { checkConnectivity } = useConnectivity();
  
  useEffect(() => {
    const checkAndNotify = async () => {
      const state = await checkConnectivity();
      callback(state);
    };
    
    checkAndNotify();
  }, [checkConnectivity, callback]);
}
