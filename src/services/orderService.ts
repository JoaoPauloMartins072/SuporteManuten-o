import api from './api';
import { OrdemDeServico, OrdemDeServicoApiResponse } from '../types/interfaces/OsAgendadosInterfaces';

// Busca detalhes de uma ordem específica
export const fetchOrderDetails = async (ordemId: number): Promise<OrdemDeServico> => {
  try {
    //console.log(`🔍 Buscando detalhes para ordemServicoId: ${ordemId}`);
    const response = await api.get<OrdemDeServico>(`/orderService/${ordemId}`);
    //console.log(`✅ Detalhes da ordem ${ordemId}:`, response.data);
    return response.data;
  } catch (error) {
    console.error(`❌ Erro ao buscar detalhes da ordem ${ordemId}:`, error);
    throw new Error(`Erro ao buscar detalhes da ordem ${ordemId}`);
  }
};

// Busca os IDs das ordens de serviço agendadas
export const fetchSchedule = async (): Promise<number[]> => {
  try {
    const response = await api.get(`/scheduling/all`);
    //console.log("📋 Resposta bruta do servidor para /scheduling/all:", response.data);

    // Extraindo os ordemServicoId e removendo duplicatas
    const ordemIds = response.data
      .map((ordem: any) => ordem.ordemServicoId)
      .filter((id: number | undefined) => id !== undefined); // Remover valores indefinidos

    //console.log("📋 IDs das ordens agendadas encontrados (validados):", ordemIds);
    return Array.from(new Set(ordemIds)); // Remove duplicatas
  } catch (error) {
    console.error("❌ Erro ao buscar IDs das ordens de serviço agendadas:", error);
    throw new Error('Erro ao buscar IDs das ordens de serviço agendadas');
  }
};



// Busca detalhes de todas as ordens agendadas
export const fetchAllOrderDetails = async (ordemIds: number[]): Promise<OrdemDeServico[]> => {
  try {
    //console.log("📋 IDs recebidos para buscar detalhes:", ordemIds);

    const promises = ordemIds.map(async (id) => {
      if (!id) {
        console.warn(`⚠️ ID inválido encontrado: ${id}`);
        return null;
      }

      try {
        return await fetchOrderDetails(id);
      } catch (error) {
        console.error(`❌ Erro ao buscar detalhes para a ordem ${id}:`, error);
        return null;
      }
    });

    const results = await Promise.all(promises);

    const validResults = results.filter((ordem) => ordem !== null) as OrdemDeServico[];
    //console.log("✅ Detalhes de ordens encontrados:", validResults);
    return validResults;
  } catch (error) {
    console.error("❌ Erro ao buscar detalhes das ordens de serviço:", error);
    throw new Error('Erro ao buscar detalhes das ordens de serviço');
  }
};


