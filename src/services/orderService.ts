import api from './api';
import { OrdemDeServico, OrdemDeServicoApiResponse } from '../types/interfaces/OsAgendadosInterfaces';
import { IAgendamento } from '../types/interfaces/IAgendamento';
import { OfflineOrderService } from './offlineOrderService';
import { logProcess, logError, logSuccess, logWarning } from '../utils/logging/logger';

// Busca detalhes de uma ordem específica
export const fetchOrderDetails = async (ordemId: number): Promise<OrdemDeServico> => {
  try {
    const response = await api.get<OrdemDeServico>(`/orderService/${ordemId}`);
    const orderData = response.data;
    
    // Salva no cache offline para uso futuro
    await OfflineOrderService.saveOrderDetails(orderData);
    
    logSuccess('OrderService', 'Detalhes da OS carregados online e salvos offline', {
      orderId: ordemId,
      orderNumber: orderData.numeroOrdemServico
    });
    
    // Console.log personalizado para debug em produção
    console.log('📋 [ORDER SERVICE] OS carregada:', {
      data: orderData.data,
      os: orderData.numeroOrdemServico,
      protocolo: orderData.protocolo,
      status: orderData.status,
      nomeCliente: orderData.nomeCliente,
      endereco: orderData.endereco
    });
    
    return orderData;
  } catch (error) {
    logError('OrderService', 'Erro online, tentando carregar do cache offline', { orderId: ordemId });
    
    // Console.log personalizado para debug em produção
    console.log('❌ [ORDER SERVICE] Erro de conexão com servidor:', { orderId: ordemId });
    
    // Se falhar online, tenta carregar do cache offline
    const cachedOrder = await OfflineOrderService.getOrderDetails(ordemId);
    if (cachedOrder) {
      logProcess('OrderService', 'OS carregada do cache offline', {
        orderId: ordemId,
        orderNumber: cachedOrder.numeroOrdemServico
      });
      
      // Console.log personalizado para debug em produção
      console.log('📱 [ORDER SERVICE] OS carregada do cache offline:', {
        data: cachedOrder.data,
        os: cachedOrder.numeroOrdemServico,
        protocolo: cachedOrder.protocolo,
        status: cachedOrder.status,
        nomeCliente: cachedOrder.nomeCliente,
        endereco: cachedOrder.endereco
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
    
    logSuccess('OrderService', 'Lista de OSs agendadas carregada online', { count: schedules.length });
    
    // Console.log personalizado para debug em produção - todas as ordens geradas
    console.log('📋 [ORDER SERVICE] Todas as ordens geradas:', schedules.map(order => ({
      data: order.data,
      os: order.numeroOrdemServico,
      protocolo: order.protocolo,
      status: order.status,
      nomeCliente: order.nomeCliente,
      endereco: order.endereco
    })));
    
    // Salva no cache offline para uso futuro
    await OfflineOrderService.saveScheduledOrders(schedules);
    
    return schedules;
  } catch (error) {
    logError('OrderService', 'Erro online, tentando carregar do cache offline');
    
    // Console.log personalizado para debug em produção
    console.log('❌ [ORDER SERVICE] Erro de conexão com servidor ao buscar agendamentos');
    
    // Se falhar online, tenta carregar do cache offline
    const cachedSchedules = await OfflineOrderService.getScheduledOrders();
    if (cachedSchedules) {
      logProcess('OrderService', 'Lista de OSs carregada do cache offline', { count: cachedSchedules.length });
      
      // Console.log personalizado para debug em produção - ordens em cache
      console.log('📱 [ORDER SERVICE] Ordens em cache (fallback offline):', cachedSchedules.map(order => ({
        data: order.data,
        os: order.numeroOrdemServico,
        protocolo: order.protocolo,
        status: order.status,
        nomeCliente: order.nomeCliente,
        endereco: order.endereco
      })));
      return cachedSchedules;
    }
    
    logError('OrderService', 'Erro ao buscar IDs das ordens de serviço agendadas', { error });
    throw new Error('Erro ao buscar IDs das ordens de serviço agendadas');
  }
};



// Busca detalhes de todas as ordens agendadas
export const fetchAllOrderDetails = async (ordemIds: number[]): Promise<OrdemDeServico[]> => {
  try {

    const promises = ordemIds.map(async (id) => {
      if (!id) {
        logWarning('OrderService', 'ID inválido encontrado', { id });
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


