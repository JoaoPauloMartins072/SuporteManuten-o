import AsyncStorage from '@react-native-async-storage/async-storage';
import { IAgendamento } from '../types/interfaces/IAgendamento';
import { OrdemDeServico } from '../types/interfaces/OsAgendadosInterfaces';

const CACHE_KEYS = {
  SCHEDULED_ORDERS: 'offline_scheduled_orders',
  ORDER_DETAILS: 'offline_order_details',
  LAST_SYNC: 'offline_last_sync_orders',
};

export class OfflineOrderService {
  // Salvar lista de OSs agendadas offline
  static async saveScheduledOrders(orders: IAgendamento[]): Promise<void> {
    try {
      await AsyncStorage.setItem(CACHE_KEYS.SCHEDULED_ORDERS, JSON.stringify(orders));
      await AsyncStorage.setItem(CACHE_KEYS.LAST_SYNC, new Date().toISOString());
      
      // Log silencioso - sem console
    } catch (error) {
      // Log silencioso - sem console
    }
  }

  // Carregar lista de OSs agendadas do cache offline
  static async getScheduledOrders(): Promise<IAgendamento[] | null> {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEYS.SCHEDULED_ORDERS);
      if (cached) {
        const orders = JSON.parse(cached) as IAgendamento[];
        // Log silencioso - sem console
        return orders;
      }
      return null;
    } catch (error) {
      // Log silencioso - sem console
      return null;
    }
  }

  // Salva detalhes de uma OS específica offline
  static async saveOrderDetails(order: OrdemDeServico): Promise<void> {
    try {
      const key = `${CACHE_KEYS.ORDER_DETAILS}_${order.id}`;
      await AsyncStorage.setItem(key, JSON.stringify(order));
      
      // Log silencioso - sem console
    } catch (error) {
      // Log silencioso - sem console
    }
  }

  // Carrega detalhes de uma OS específica do cache offline
  static async getOrderDetails(orderId: number): Promise<OrdemDeServico | null> {
    try {
      const key = `${CACHE_KEYS.ORDER_DETAILS}_${orderId}`;
      const cached = await AsyncStorage.getItem(key);
      if (cached) {
        const order = JSON.parse(cached) as OrdemDeServico;
        // Log silencioso - sem console
        return order;
      }
      return null;
    } catch (error) {
      // Log silencioso - sem console
      return null;
    }
  }

  // Verifica se há dados offline disponíveis
  static async hasOfflineData(): Promise<boolean> {
    try {
      const scheduledOrders = await AsyncStorage.getItem(CACHE_KEYS.SCHEDULED_ORDERS);
      return scheduledOrders !== null;
    } catch {
      return false;
    }
  }

  // Obtém informações sobre o cache
  static async getCacheInfo(): Promise<{
    hasScheduledOrders: boolean;
    hasOrderDetails: boolean;
    lastSync: string | null;
  }> {
    try {
      const scheduledOrders = await AsyncStorage.getItem(CACHE_KEYS.SCHEDULED_ORDERS);
      const lastSync = await AsyncStorage.getItem(CACHE_KEYS.LAST_SYNC);
      
      // Verifica se há pelo menos uma OS com detalhes
      const keys = await AsyncStorage.getAllKeys();
      const orderDetailKeys = keys.filter(key => key.startsWith(CACHE_KEYS.ORDER_DETAILS));
      
      return {
        hasScheduledOrders: scheduledOrders !== null,
        hasOrderDetails: orderDetailKeys.length > 0,
        lastSync,
      };
    } catch {
      return {
        hasScheduledOrders: false,
        hasOrderDetails: false,
        lastSync: null,
      };
    }
  }

  // Limpa todos os dados offline
  static async clearCache(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const offlineKeys = keys.filter(key => 
        key.startsWith(CACHE_KEYS.SCHEDULED_ORDERS) ||
        key.startsWith(CACHE_KEYS.ORDER_DETAILS) ||
        key === CACHE_KEYS.LAST_SYNC
      );
      
      await AsyncStorage.multiRemove(offlineKeys);
      
      // Log silencioso - sem console
    } catch (error) {
      // Log silencioso - sem console
    }
  }
}
