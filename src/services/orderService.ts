import api from './api';
import { OrdemDeServico, OrdemDeServicoApiResponse } from '../types/interfaces/OsAgendadosInterfaces';
import { IAgendamento } from '../types/interfaces/IAgendamento';

// Busca detalhes de uma ordem específica
export const fetchOrderDetails = async (ordemId: number): Promise<OrdemDeServico> => {
  try {
    const response = await api.get<OrdemDeServico>(`/orderService/${ordemId}`);
    return response.data;
  } catch (error) {
    throw new Error(`Erro ao buscar detalhes da ordem ${ordemId}`);
  }
};

// Busca os IDs das ordens de serviço agendadas
export const fetchSchedule = async (): Promise<IAgendamento[]> => {
  try {
    const response = await api.get<IAgendamento[]>(`/scheduling/all/mobile`);
    console.log(" Conteúdo bruto da resposta:", response);
    return response.data

  } catch (error) {
    console.error("❌ Erro ao buscar IDs das ordens de serviço agendadas:", error);
    throw new Error('Erro ao buscar IDs das ordens de serviço agendadas');
  }
};



// Busca detalhes de todas as ordens agendadas
export const fetchAllOrderDetails = async (ordemIds: number[]): Promise<OrdemDeServico[]> => {
  try {

    const promises = ordemIds.map(async (id) => {
      if (!id) {
        console.warn(`⚠️ ID inválido encontrado: ${id}`);
        return null;
      }

      try {
        return await fetchOrderDetails(id);
      } catch (error) {
        return null;
      }
    });

    const results = await Promise.all(promises);

    const validResults = results.filter((ordem) => ordem !== null) as OrdemDeServico[];
    return validResults;
  } catch (error) {
    throw new Error('Erro ao buscar detalhes das ordens de serviço');
  }
};


