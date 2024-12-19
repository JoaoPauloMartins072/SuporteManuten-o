import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';
import { getAuthToken } from './tokenService';

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
  };
}

// Serviço para autenticação
export const loginService = async (credentials: LoginRequest): Promise<LoginResponse> => {
  try {
    const response = await api.post<LoginResponse>('auth/authenticate/tecnico', credentials);

    // Salva o token no AsyncStorage
    await AsyncStorage.setItem('token', response.data.token);

    return response.data; // Retorna os dados da resposta (token e usuário)
  } catch (error: any) {
    // Trata erros e retorna uma mensagem apropriada
    console.log(error)
    if (error.response && error.response.data) {
      throw new Error(error.response.data.message || 'Erro ao fazer login');
    } else {
      throw new Error('Erro de rede. Tente novamente mais tarde.');
    }
  }
};

export const isLogged = async (): Promise<boolean> => {
  try {
    const token = await getAuthToken();
    return !!token;
  } catch (error) {
    console.error('Erro ao verificar autenticação:', error);
    return false;
  }
}

export const meAsync = async (): Promise<any> => {
  try {
    const token = await getAuthToken();
    console.log('meToken', token);
    const response = await api.get('auth/me');

    return true
  } catch (error: any) {
    // Trata erros e retorna uma mensagem apropriada
    console.log(error.status)
    return false;
  }
};