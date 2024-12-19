import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
  baseURL: 'https://0554-2804-7f0-b580-2c1e-b507-3181-c2a3-7c8d.ngrok-free.app/api/', // URL de produção
  // baseURL: 'https://alltec.ibasolutions.com.br/alltec/api/', // URL de produção
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor de requisição para incluir o token
api.interceptors.request.use(
  async (config) => {
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de resposta para tratar erros de autenticação
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response) {
      const { status, data, headers } = error.response;

      if (status === 401) {
        console.error('Erro 401: Token inválido ou expirado.');

        // Verificar se o usuário está desabilitado
        if (data.message === 'Usuário desabilitado') {
          console.error('Usuário desabilitado. Redirecionando...');
          await removeToken();
          window.location.href = '/home'; // Redirecionar para a página inicial
          return;
        }

        // Verificar se o cabeçalho indica token inválido
        if (headers['x-token-invalid'] === 'true') {
          console.error('Token inválido detectado no cabeçalho. Redirecionando...');
          await removeToken();
          window.location.href = '/home'; // Redirecionar para a página inicial
          return;
        }

        // Caso genérico de erro 401
        await removeToken();
        window.location.href = '/login'; // Redirecionar para login
      }
    }

    return Promise.reject(error);
  }
);

export default api;
