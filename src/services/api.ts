import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { refreshAuthToken, logout } from './authService';

// Função para obter o token do AsyncStorage
const getToken = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    return token;
  } catch (error) {
    console.error('Erro ao obter token do AsyncStorage:', error);
    return null;
  }
};

// Função para remover o token do AsyncStorage
const removeToken = async () => {
  try {
    await AsyncStorage.removeItem('token');
  } catch (error) {
    console.error('Erro ao remover token do AsyncStorage:', error);
  }
};

// Criação da instância Axios
const api = axios.create({
  //baseURL: 'https://0554-7f0-b580-2c1e-b507-3181-c2a3-7c8d.ngrok-free.app/api/', // URL ngrokantigaexempl
  //baseURL: 'https://97b93cbfa6a3.ngrok-free.app/api', // URL ngrok
  baseURL: 'https://alltec-api.ibasolutions.com.br/alltec/api', // URL de produção
  //baseURL: 'http://localhost:3000', // URL local para testes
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
      console.log(data);

      if (status === 401) {
        // Verificar se é uma tentativa de refresh para evitar loop infinito
        if (originalRequest._retry) {
          console.error('Refresh token falhou, fazendo logout');
          await logout();
          return Promise.reject(error);
        }

        if (data.message === 'Usuário desabilitado') {
          console.error('Usuário desabilitado. Redirecionando...');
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
          console.log('Token expirado, tentando refresh automático...');
          originalRequest._retry = true;
          
          const refreshSuccess = await refreshAuthToken();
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
          console.error('Erro no refresh automático:', refreshError);
        }

        // Se chegou aqui, refresh falhou
        await logout();
      }
    }

    return Promise.reject(error);
  }
);

export default api;
