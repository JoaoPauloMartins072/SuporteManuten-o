import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAuthToken, removeAuthToken, setAuthToken } from './tokenService';
import { setAuthCallbacks } from './api';
import { shouldLogSubCategory } from '../config/loggingConfig';

// Importar api após definir as funções para evitar require cycle
let api: any = null;

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
  refreshToken?: string;
  user?: {
    id: number;
    name: string;
    email: string;
  };
  expiresIn?: number; // Tempo de expiração em segundos (opcional)
}

interface RefreshTokenResponse {
  token: string;
  refreshToken?: string;
  expiresIn?: number;
}

// Função de logging centralizada
const log = (message: string, data?: any, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
  if (!shouldLogSubCategory('auth', 'login')) return;
  
  // Log silencioso - sem console
};

// Serviço para autenticação ONLINE-ONLY
export const loginService = async (credentials: LoginRequest): Promise<LoginResponse> => {
  try {
    log('🚀 Iniciando processo de login ONLINE', { 
      email: credentials.email,
      timestamp: new Date().toISOString()
    });

    // Fazer login online
    const response = await api.post<LoginResponse>('auth/authenticate/tecnico', credentials);
    const data = response.data || ({} as LoginResponse);

    // Garantias e defaults
    const token = data.token;
    if (!token) {
      throw new Error('Resposta da API sem token.');
    }
    const refreshToken = data.refreshToken || null;
    const expiresIn = typeof data.expiresIn === 'number' && data.expiresIn > 0 ? data.expiresIn : 24 * 60 * 60; // padrão: 24h

    log('✅ Login online bem-sucedido', { 
      email: credentials.email,
      userId: data.user?.id ?? null,
      expiresIn,
      timestamp: new Date().toISOString()
    }, 'success');
    
    // Console.log personalizado para debug em produção
    console.log('✅ [AUTH SERVICE] Login realizado com sucesso:', {
      email: credentials.email,
      userId: data.user?.id ?? null,
      timestamp: new Date().toISOString()
    });

    // Salvar token e refresh token
    await setAuthToken(token);
    if (refreshToken) {
      await AsyncStorage.setItem('refreshToken', refreshToken);
    }
    await AsyncStorage.setItem('tokenExpiry', (Date.now() + (expiresIn * 1000)).toString());

    // Retornar objeto normalizado
    return { token, refreshToken: refreshToken || undefined, user: data.user, expiresIn };
  } catch (error: any) {
    log('❌ Erro no processo de login', { 
      error: error.message,
      email: credentials.email,
      timestamp: new Date().toISOString()
    }, 'error');
    
    // Console.log personalizado para debug em produção
    console.log('❌ [AUTH SERVICE] Erro de conexão com servidor:', {
      error: error.message,
      email: credentials.email,
      timestamp: new Date().toISOString()
    });
    
    throw new Error('Erro no processo de login. Verifique suas credenciais e tente novamente.');
  }
};

// Verificar se está logado
export const isLogged = async (): Promise<boolean> => {
  try {
    log('🔍 Verificando status de autenticação', { timestamp: new Date().toISOString() });

    const token = await getAuthToken();
    if (!token) {
      log('❌ Nenhum token encontrado', { timestamp: new Date().toISOString() });
      return false;
    }

    // Verificar se o token expirou
    const tokenExpiry = await AsyncStorage.getItem('tokenExpiry');
    if (tokenExpiry) {
      const expiryTime = parseInt(tokenExpiry);
      if (Date.now() >= expiryTime) {
        log('⚠️ Token expirado, tentando refresh', { 
          expiryTime: new Date(expiryTime).toISOString(),
          currentTime: new Date().toISOString()
        }, 'warning');
        
        // Tentar refresh do token
        const refreshSuccess = await refreshAuthToken();
        if (!refreshSuccess) {
          log('❌ Refresh do token falhou', { timestamp: new Date().toISOString() });
          await logout();
          return false;
        }
      }
    }

    log('✅ Token válido encontrado', { timestamp: new Date().toISOString() }, 'success');
    return true;
  } catch (error) {
    log('❌ Erro ao verificar autenticação', { 
      error: error instanceof Error ? error.message : String(error),
      timestamp: new Date().toISOString()
    }, 'error');
    return false;
  }
};

// Verificar dados do usuário
export const meAsync = async (): Promise<boolean> => {
  try {
    log('🔍 Verificando dados do usuário', { timestamp: new Date().toISOString() });

    // Verificar se o token ainda é válido
    const isValid = await isLogged();
    if (!isValid) {
      log('❌ Token inválido', { timestamp: new Date().toISOString() });
      return false;
    }

    // Tentar verificar com a API
    try {
      await api.get('auth/me');
      log('✅ Dados do usuário verificados com sucesso', { timestamp: new Date().toISOString() }, 'success');
      return true;
    } catch (apiError: any) {
      log('❌ Falha na verificação da API', { 
        error: apiError.message,
        timestamp: new Date().toISOString()
      }, 'error');
      
      // Se falhou na API, verificar se é problema de token
      if (apiError.response?.status === 401) {
        log('⚠️ Token inválido na API, tentando refresh', { timestamp: new Date().toISOString() });
        const refreshSuccess = await refreshAuthToken();
        if (refreshSuccess) {
          // Tentar novamente após refresh
          try {
            await api.get('auth/me');
            log('✅ Dados do usuário verificados após refresh', { timestamp: new Date().toISOString() }, 'success');
            return true;
          } catch (retryError) {
            log('❌ Falha na verificação após refresh', { 
              error: retryError instanceof Error ? retryError.message : String(retryError),
              timestamp: new Date().toISOString()
            }, 'error');
          }
        }
      }
      
      return false;
    }
  } catch (error: any) {
    log('❌ Erro ao verificar dados do usuário', { 
      error: error.message,
      timestamp: new Date().toISOString()
    }, 'error');
    
    return false;
  }
};

// Refresh do token de autenticação
export const refreshAuthToken = async (): Promise<boolean> => {
  try {
    log('🔄 Iniciando refresh do token', { timestamp: new Date().toISOString() });

    const refreshToken = await AsyncStorage.getItem('refreshToken');
    if (!refreshToken) {
      log('❌ Nenhum refresh token encontrado', { timestamp: new Date().toISOString() });
      return false;
    }

    // Fazer refresh do token
    const response = await api.post<RefreshTokenResponse>('auth/refresh', { refreshToken });
    const data = response.data || ({} as RefreshTokenResponse);

    const newToken = data.token;
    if (!newToken) {
      log('❌ Resposta do refresh sem token', { timestamp: new Date().toISOString() }, 'error');
      return false;
    }
    const newRefreshToken = data.refreshToken || refreshToken;
    const expiresIn = typeof data.expiresIn === 'number' && data.expiresIn > 0 ? data.expiresIn : 24 * 60 * 60; // padrão 24h

    // Atualizar tokens
    await setAuthToken(newToken);
    await AsyncStorage.setItem('refreshToken', newRefreshToken);
    await AsyncStorage.setItem('tokenExpiry', (Date.now() + (expiresIn * 1000)).toString());

    log('✅ Token refreshado com sucesso', { 
      newExpiresIn: expiresIn,
      timestamp: new Date().toISOString()
    }, 'success');

    return true;
  } catch (error: any) {
    log('❌ Erro no refresh do token', { 
      error: error.message,
      timestamp: new Date().toISOString()
    }, 'error');
    
    return false;
  }
};

// Logout
export const logout = async (): Promise<void> => {
  try {
    log('🚪 Iniciando logout', { timestamp: new Date().toISOString() });

    // Remover tokens
    await removeAuthToken();
    await AsyncStorage.multiRemove(['refreshToken', 'tokenExpiry']);

    log('✅ Logout realizado com sucesso', { timestamp: new Date().toISOString() }, 'success');
  } catch (error: any) {
    log('❌ Erro no logout', { 
      error: error.message,
      timestamp: new Date().toISOString()
    }, 'error');
    
    // Forçar remoção mesmo com erro
    try {
      await removeAuthToken();
      await AsyncStorage.multiRemove(['refreshToken', 'tokenExpiry']);
    } catch (forceError) {
      log('❌ Erro ao forçar limpeza de tokens', { 
        error: forceError instanceof Error ? forceError.message : String(forceError),
        timestamp: new Date().toISOString()
      }, 'error');
    }
  }
};

// Verificar tempo restante do token
export const getTokenTimeRemaining = async (): Promise<number> => {
  try {
    const tokenExpiry = await AsyncStorage.getItem('tokenExpiry');
    if (!tokenExpiry) return 0;
    
    const expiryTime = parseInt(tokenExpiry);
    const remaining = expiryTime - Date.now();
    
    return Math.max(0, Math.floor(remaining / 1000)); // Retorna segundos restantes
  } catch (error) {
    return 0;
  }
};

// Obter informações de debug
export const getAuthDebugInfo = async (): Promise<any> => {
  try {
    const token = await getAuthToken();
    const refreshToken = await AsyncStorage.getItem('refreshToken');
    const tokenExpiry = await AsyncStorage.getItem('tokenExpiry');
    const timeRemaining = await getTokenTimeRemaining();

    const debugInfo = {
      hasToken: !!token,
      hasRefreshToken: !!refreshToken,
      tokenLength: token ? token.length : 0,
      refreshTokenLength: refreshToken ? refreshToken.length : 0,
      tokenExpiry: tokenExpiry ? new Date(parseInt(tokenExpiry)).toISOString() : null,
      timeRemainingSeconds: timeRemaining,
      timeRemainingMinutes: Math.floor(timeRemaining / 60),
      timestamp: new Date().toISOString()
    };

    log('🔍 Informações de debug de autenticação solicitadas', { debugInfo, timestamp: new Date().toISOString() });

    return debugInfo;
  } catch (error: any) {
    log('❌ Erro ao obter informações de debug', { 
      error: error.message,
      timestamp: new Date().toISOString()
    }, 'error');
    
    return null;
  }
};

// Função para inicializar o api e registrar callbacks
export const initializeAuthService = async () => {
  // Importar api dinamicamente para evitar require cycle
  const apiModule = await import('./api');
  api = apiModule.default;
  
  // Registrar callbacks
  setAuthCallbacks(refreshAuthToken, logout);
};