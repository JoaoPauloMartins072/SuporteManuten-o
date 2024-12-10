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
// Crie a instância do Axios
const api = axios.create({
  // baseURL: `https://localhost:7210/api/`, // URL base da sua API para desenvolvimento local
  // baseURL: `https://b897-2001-bb6-722c-b900-4073-ffcc-4ee9-7eeb.ngrok-free.app/api/`, // URL base para testes com ngrok
  baseURL: `https://alltec.ibasolutions.com.br/alltec/api/`, // URL base de produção
  timeout: 30000, // Timeout opcional
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor de requisição para incluir o token Bearer
api.interceptors.request.use(
  async (config) => {
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);



// Interceptor de resposta para tratar erros de autenticação (401 Unauthorized)
api.interceptors.response.use(
  (response) => response, // Retorna a resposta normalmente se não houver erro
  (error) => {
    if (error.response && error.response.status === 401) {
      console.error('Token inválido ou expirado. Redirecionando para o login...');
      // Redirecionar para a página de login
      window.location.href = '/login'; // Ajuste conforme a rota da sua página de login
    }
    return Promise.reject(error);
  }
);

export default api;
