import axios from 'axios';
import { getToken, removeToken } from './tokenService';

// Callbacks para quebrar o require cycle
let refreshTokenCallback: (() => Promise<boolean>) | null = null;
let logoutCallback: (() => Promise<void>) | null = null;

// Função para registrar callbacks
export const setAuthCallbacks = (refresh: () => Promise<boolean>, logout: () => Promise<void>) => {
  refreshTokenCallback = refresh;
  logoutCallback = logout;
};

// Criação da instância Axios
const api = axios.create({
  //baseURL: 'https://0554-7f0-b580-2c1e-b507-3181-c2a3-7c8d.ngrok-free.app/api/', // URL ngrokantigaexempl
  //baseURL: 'https://97b93cbfa6a3.ngrok-free.app/api', // URL ngrok
  //baseURL: 'https://alltec-api.ibasolutions.com.br/alltec/api', // URL de produção
  baseURL: 'https://localhost:7210/api', // URL local para testes
  timeout: 60000,
  headers: { 
    'Content-Type': 'application/json', 
  },
});

// Interceptor de requisição para incluir o token
api.interceptors.request.use(
  async (config) => {
    const token = await getToken();
    // Log silencioso - sem console

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    // Log silencioso - sem console
    return Promise.reject(error);
  }
);

// Interceptor de resposta para tratar erros de autenticação
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response) {
      const { status, data, headers } = error.response;

      if (status === 401) {
        // Verificar se é uma tentativa de refresh para evitar loop infinito
        if (originalRequest._retry) {
          console.error('❌ [API] Refresh token falhou, fazendo logout');
          if (logoutCallback) {
            await logoutCallback();
          }
          return Promise.reject(error);
        }

        if (data.message === 'Usuário desabilitado') {
          console.error('❌ [API] Usuário desabilitado. Redirecionando...');
          await removeToken();
          return Promise.reject(error);
        }

        // Verificar se o cabeçalho indica token inválido
        if (headers['x-token-invalid'] === 'true') {
          await removeToken();
          return Promise.reject(error);
        }

        // Tentar refresh do token
        try {
          console.log('🔄 [API] Token expirado, tentando refresh automático...');
          originalRequest._retry = true;
          
          const refreshSuccess = refreshTokenCallback ? await refreshTokenCallback() : false;
          if (refreshSuccess) {
            // Obter novo token
            const newToken = await getToken();
            if (newToken) {
              // Atualizar header da requisição original
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              // Retentar a requisição original
              return api(originalRequest);
            }
          }
        } catch (refreshError) {
          console.error('❌ [API] Erro no refresh automático:', refreshError);
        }

        // Se chegou aqui, refresh falhou
        if (logoutCallback) {
          await logoutCallback();
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;
