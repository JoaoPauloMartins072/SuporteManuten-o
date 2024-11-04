import api from './api';
import { OrdemDeServico } from '../types/interfaces/OrdemDeServicoInterfaces';
import { OrdemDeServicoApiResponse } from '../types/interfaces/OsAgendadosInterfaces';

export const fetchOrderDetails = async (ordemId: number): Promise<OrdemDeServico> => {
  try {
    const response = await api.get<OrdemDeServico>(`/orderService/${ordemId}`);
    return response.data;
  } catch (error) {
    throw new Error('Erro ao buscar os detalhes da ordem');
  }
};

export const fetchUsers = async (): Promise<OrdemDeServicoApiResponse> => {
  try {
    const response = await api.get<OrdemDeServicoApiResponse>(`/orderService/all`);
    return response.data;
  } catch (error) {
    throw new Error('Erro ao buscar ordens de serviço');
  }
};
