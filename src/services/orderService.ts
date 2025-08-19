import api from './api';
import { OrdemDeServico, OrdemDeServicoApiResponse } from '../types/interfaces/OsAgendadosInterfaces';
import { IAgendamento } from '../types/interfaces/IAgendamento';
import { OfflineOrderService } from './offlineOrderService';

// Busca detalhes de uma ordem específica
export const fetchOrderDetails = async (ordemId: number): Promise<OrdemDeServico> => {
  try {
    const response = await api.get<OrdemDeServico>(`/orderService/${ordemId}`);
    const orderData = response.data;
    
    // Salva no cache offline para uso futuro
    await OfflineOrderService.saveOrderDetails(orderData);
    
    console.log('✅ Detalhes da OS carregados online e salvos offline', {
      orderId: ordemId,
      orderNumber: orderData.numeroOrdemServico
    });
    
    return orderData;
  } catch (error) {
    console.log('❌ Erro online, tentando carregar do cache offline...', { orderId: ordemId });
    
    // Se falhar online, tenta carregar do cache offline
    const cachedOrder = await OfflineOrderService.getOrderDetails(ordemId);
    if (cachedOrder) {
      console.log('📱 OS carregada do cache offline', {
        orderId: ordemId,
        orderNumber: cachedOrder.numeroOrdemServico
      });
      return cachedOrder;
    }
    
    throw new Error(`Erro ao buscar detalhes da ordem ${ordemId}`);
  }
};

// Busca os IDs das ordens de serviço agendadas
export const fetchSchedule = async (): Promise<IAgendamento[]> => {
  try {
    const response = await api.get<IAgendamento[]>(`/scheduling/all/mobile`);
    const schedules = response.data;
    
    console.log("✅ Lista de OSs agendadas carregada online", { count: schedules.length });
    
    // Salva no cache offline para uso futuro
    await OfflineOrderService.saveScheduledOrders(schedules);
    
    return schedules;
  } catch (error) {
    console.log("❌ Erro online, tentando carregar do cache offline...");
    
    // Se falhar online, tenta carregar do cache offline
    const cachedSchedules = await OfflineOrderService.getScheduledOrders();
    if (cachedSchedules) {
      console.log("📱 Lista de OSs carregada do cache offline", { count: cachedSchedules.length });
      return cachedSchedules;
    }
    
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


