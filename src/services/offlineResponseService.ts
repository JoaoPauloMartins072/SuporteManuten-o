import AsyncStorage from '@react-native-async-storage/async-storage';
import { shouldLogSubCategory } from '../config/loggingConfig';

// Interface para respostas salvas no cache
export interface CachedQuizResponse {
  id: number;
  orderServiceId: number;
  quizId: number;
  resposta: string;
  reprovacao: boolean;
  observacao: string;
  imagens: Array<{
    id: string;
    uri: string;
    localPath?: string;
  }>;
  timestamp: number;
  synced: boolean;
}

const CACHE_KEYS = {
  RESPONSES: 'offline_quiz_responses',
  LAST_SYNC: 'offline_responses_last_sync',
};

export class OfflineResponseService {
  // Salvar respostas no cache offline
  static async saveResponses(orderServiceId: number, responses: any[]): Promise<void> {
    try {
      if (!shouldLogSubCategory('offline', 'responses')) return;
      
      const timestamp = new Date().toISOString();
      console.log('💾 [OfflineResponseService] Salvando respostas no cache offline', {
        orderServiceId,
        responsesCount: responses.length,
        timestamp
      });

      // Converter para formato de cache - suporte para diferentes tipos de formulário
      const cachedResponses: CachedQuizResponse[] = responses.map(response => {
        // Suporte para diferentes formatos de resposta
        let quizId: number;
        let resposta: string;
        let observacao: string;
        let imagens: Array<{ id: string; uri: string; localPath?: string }>;

        if (response.quizId) {
          // Formato padrão (FormularioOrdem)
          quizId = response.quizId;
          resposta = response.resposta || response.response || 'N/OK';
          observacao = response.observacao || '';
          imagens = response.imagens || [];
        } else if (response.quizReportId) {
          // Formato Procedimento
          quizId = response.quizReportId;
          resposta = 'N/OK'; // Procedimento não tem select
          observacao = response.observacao || '';
          imagens = response.arquivos?.map((uri: string, index: number) => ({
            id: `${Date.now()}_${index}`,
            uri: uri
          })) || [];
        } else {
          // ✅ CORREÇÃO: Formato Comissionamento (dicionário simples)
          // O Comissionamento retorna um objeto com quizId como chave e resposta como valor
          const quizIdKey = Object.keys(response).find(key => !isNaN(parseInt(key)));
          if (quizIdKey) {
            quizId = parseInt(quizIdKey);
            resposta = response[quizIdKey] as string || 'N/OK';
            observacao = `Comissionamento: ${resposta}`;
          } else {
            // Fallback se não encontrar quizId válido
            quizId = Date.now();
            resposta = 'N/OK';
            observacao = 'Comissionamento: N/OK';
          }
          imagens = [];
        }

        return {
          id: response.id || Date.now(),
          orderServiceId: response.orderServiceId || orderServiceId,
          quizId,
          resposta,
          reprovacao: response.reprovacao || false,
          observacao,
          imagens,
          timestamp: Date.now(),
          synced: true // Já sincronizadas com o servidor
        };
      });

      // Salvar no AsyncStorage
      await AsyncStorage.setItem(
        `${CACHE_KEYS.RESPONSES}_${orderServiceId}`,
        JSON.stringify(cachedResponses)
      );

      await AsyncStorage.setItem(CACHE_KEYS.LAST_SYNC, timestamp);

      console.log('✅ [OfflineResponseService] Respostas salvas no cache offline com sucesso', {
        orderServiceId,
        cachedCount: cachedResponses.length,
        timestamp
      });
    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao salvar respostas no cache', {
        error: error instanceof Error ? error.message : 'Unknown error',
        orderServiceId,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Carregar respostas do cache offline
  static async getResponses(orderServiceId: number): Promise<CachedQuizResponse[] | null> {
    try {
      if (!shouldLogSubCategory('offline', 'responses')) return null;
      
      console.log('📱 [OfflineResponseService] Buscando respostas no cache offline', {
        orderServiceId,
        timestamp: new Date().toISOString()
      });

      const cached = await AsyncStorage.getItem(`${CACHE_KEYS.RESPONSES}_${orderServiceId}`);
      
      if (cached) {
        const responses = JSON.parse(cached) as CachedQuizResponse[];
        
        console.log('✅ [OfflineResponseService] Respostas encontradas no cache offline', {
          orderServiceId,
          responsesCount: responses.length,
          timestamp: new Date().toISOString()
        });
        
        return responses;
      }

      console.log('ℹ️ [OfflineResponseService] Nenhuma resposta encontrada no cache', {
        orderServiceId,
        timestamp: new Date().toISOString()
      });
      
      return null;
    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao carregar respostas do cache', {
        error: error instanceof Error ? error.message : 'Unknown error',
        orderServiceId,
        timestamp: new Date().toISOString()
      });
      return null;
    }
  }

  // Salvar uma resposta individual no cache
  static async saveResponse(response: Omit<CachedQuizResponse, 'id' | 'timestamp' | 'synced'>): Promise<void> {
    try {
      if (!shouldLogSubCategory('offline', 'responses')) return;
      
      const timestamp = new Date().toISOString();
      console.log('💾 [OfflineResponseService] Salvando resposta individual no cache', {
        orderServiceId: response.orderServiceId,
        quizId: response.quizId,
        timestamp
      });

      // Buscar respostas existentes
      const existingResponses = await this.getResponses(response.orderServiceId) || [];
      
      // Verificar se já existe
      const existingIndex = existingResponses.findIndex(r => r.quizId === response.quizId);
      
      const newResponse: CachedQuizResponse = {
        ...response,
        id: Date.now(),
        timestamp: Date.now(),
        synced: false // Não sincronizada ainda
      };

      if (existingIndex >= 0) {
        // Atualizar existente
        existingResponses[existingIndex] = newResponse;
      } else {
        // Adicionar nova
        existingResponses.push(newResponse);
      }

      // Salvar de volta no cache
      await AsyncStorage.setItem(
        `${CACHE_KEYS.RESPONSES}_${response.orderServiceId}`,
        JSON.stringify(existingResponses)
      );

      console.log('✅ [OfflineResponseService] Resposta salva no cache com sucesso', {
        orderServiceId: response.orderServiceId,
        quizId: response.quizId,
        totalCached: existingResponses.length,
        timestamp
      });
    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao salvar resposta no cache', {
        error: error instanceof Error ? error.message : 'Unknown error',
        response,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Marcar resposta como sincronizada
  static async markAsSynced(orderServiceId: number, quizId: number): Promise<void> {
    try {
      if (!shouldLogSubCategory('offline', 'responses')) return;
      
      console.log('✅ [OfflineResponseService] Marcando resposta como sincronizada', {
        orderServiceId,
        quizId,
        timestamp: new Date().toISOString()
      });

      const responses = await this.getResponses(orderServiceId);
      if (responses) {
        const response = responses.find(r => r.quizId === quizId);
        if (response) {
          response.synced = true;
          await AsyncStorage.setItem(
            `${CACHE_KEYS.RESPONSES}_${orderServiceId}`,
            JSON.stringify(responses)
          );
          
          console.log('✅ [OfflineResponseService] Resposta marcada como sincronizada', {
            orderServiceId,
            quizId,
            timestamp: new Date().toISOString()
          });
        }
      }
    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao marcar resposta como sincronizada', {
        error: error instanceof Error ? error.message : 'Unknown error',
        orderServiceId,
        quizId,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Verificar se há respostas não sincronizadas
  static async hasUnsyncedResponses(orderServiceId: number): Promise<boolean> {
    try {
      const responses = await this.getResponses(orderServiceId);
      if (responses) {
        return responses.some(r => !r.synced);
      }
      return false;
    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao verificar respostas não sincronizadas', {
        error: error instanceof Error ? error.message : 'Unknown error',
        orderServiceId
      });
      return false;
    }
  }

  // Obter respostas não sincronizadas
  static async getUnsyncedResponses(orderServiceId: number): Promise<CachedQuizResponse[]> {
    try {
      const responses = await this.getResponses(orderServiceId);
      if (responses) {
        return responses.filter(r => !r.synced);
      }
      return [];
    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao obter respostas não sincronizadas', {
        error: error instanceof Error ? error.message : 'Unknown error',
        orderServiceId
      });
      return [];
    }
  }

  // Limpar cache de uma ordem específica
  static async clearOrderCache(orderServiceId: number): Promise<void> {
    try {
      if (!shouldLogSubCategory('offline', 'responses')) return;
      
      console.log('🧹 [OfflineResponseService] Limpando cache da ordem', {
        orderServiceId,
        timestamp: new Date().toISOString()
      });

      await AsyncStorage.removeItem(`${CACHE_KEYS.RESPONSES}_${orderServiceId}`);
      
      console.log('✅ [OfflineResponseService] Cache da ordem limpo com sucesso', {
        orderServiceId,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao limpar cache da ordem', {
        error: error instanceof Error ? error.message : 'Unknown error',
        orderServiceId,
        timestamp: new Date().toISOString()
      });
    }
  }

  // Obter informações do cache
  static async getCacheInfo(): Promise<{
    hasResponses: boolean;
    lastSync: string | null;
    totalOrders: number;
  }> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const responseKeys = keys.filter(key => key.startsWith(CACHE_KEYS.RESPONSES));
      const lastSync = await AsyncStorage.getItem(CACHE_KEYS.LAST_SYNC);

      return {
        hasResponses: responseKeys.length > 0,
        lastSync,
        totalOrders: responseKeys.length
      };
    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao obter informações do cache', {
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      return {
        hasResponses: false,
        lastSync: null,
        totalOrders: 0
      };
    }
  }

  // 🔧 NOVA FUNÇÃO: Limpar TODOS os caches conflitantes
  static async clearAllConflictingCaches(): Promise<void> {
    try {
      console.log('🧹 [OfflineResponseService] Iniciando limpeza completa de todos os caches...');
      
      const allKeys = await AsyncStorage.getAllKeys();
      console.log('📋 [OfflineResponseService] Todas as chaves encontradas:', allKeys);
      
      // Chaves que podem estar conflitando
      const conflictingKeys = allKeys.filter(key => 
        key.includes('offline_quiz') || 
        key.includes('offline_responses') ||
        key.includes('offline_scheduled') ||
        key.includes('offline_forms') ||
        key.includes('quiz_data') ||
        key.includes('quiz_images')
      );
      
      console.log('🚨 [OfflineResponseService] Chaves conflitantes encontradas:', conflictingKeys);
      
      // Remover todas as chaves conflitantes
      for (const key of conflictingKeys) {
        await AsyncStorage.removeItem(key);
        console.log(`🗑️ [OfflineResponseService] Removida chave: ${key}`);
      }
      
      console.log('✅ [OfflineResponseService] Limpeza completa realizada com sucesso!', {
        removedKeys: conflictingKeys.length,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao limpar caches conflitantes', {
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      });
    }
  }

  // 🔍 NOVA FUNÇÃO: Debug detalhado do cache
  static async debugCache(orderServiceId: number): Promise<void> {
    try {
      console.log('🔍 [OfflineResponseService] DEBUG: Analisando cache detalhadamente...', {
        orderServiceId,
        timestamp: new Date().toISOString()
      });
      
      const allKeys = await AsyncStorage.getAllKeys();
      const responseKeys = allKeys.filter(key => key.includes('offline_quiz'));
      
      console.log('📋 [OfflineResponseService] DEBUG: Chaves de quiz encontradas:', responseKeys);
      
      for (const key of responseKeys) {
        try {
          const value = await AsyncStorage.getItem(key);
          if (value) {
            const parsed = JSON.parse(value);
            console.log(`🔍 [OfflineResponseService] DEBUG: Chave ${key}:`, {
              type: typeof parsed,
              isArray: Array.isArray(parsed),
              length: Array.isArray(parsed) ? parsed.length : 'N/A',
              sample: Array.isArray(parsed) && parsed.length > 0 ? parsed[0] : parsed,
              timestamp: new Date().toISOString()
            });
          }
        } catch (parseError) {
          console.log(`🔍 [OfflineResponseService] DEBUG: Chave ${key} - Erro ao fazer parse:`, parseError);
        }
      }
      
    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro no debug do cache', {
        error: error instanceof Error ? error.message : 'Unknown error',
        orderServiceId,
        timestamp: new Date().toISOString()
      });
    }
  }

  // 🚀 NOVA FUNÇÃO: Salvar MÚLTIPLOS CARDS de uma vez
  static async saveMultipleCards(
    orderServiceId: number, 
    cardsData: Array<{
      quizId: number;
      resposta: string;
      reprovacao: boolean;
      observacao: string;
      imagens: Array<{ id: string; uri: string; localPath?: string }>;
    }>
  ): Promise<void> {
    try {
      if (!shouldLogSubCategory('offline', 'responses')) return;
      
      const timestamp = new Date().toISOString();
      console.log('🚀 [OfflineResponseService] Salvando MÚLTIPLOS CARDS no cache', {
        orderServiceId,
        cardsCount: cardsData.length,
        timestamp
      });

      // Buscar respostas existentes
      const existingResponses = await this.getResponses(orderServiceId) || [];
      
      // Criar mapa para atualização rápida
      const existingMap = new Map(existingResponses.map(r => r.quizId));
      
      // Processar cada card
      const updatedResponses: CachedQuizResponse[] = [...existingResponses];
      
      for (const cardData of cardsData) {
        const newResponse: CachedQuizResponse = {
          id: Date.now() + Math.random(), // ID único
          orderServiceId,
          quizId: cardData.quizId,
          resposta: cardData.resposta,
          reprovacao: cardData.reprovacao,
          observacao: cardData.observacao,
          imagens: cardData.imagens,
          timestamp: Date.now(),
          synced: false // Não sincronizado ainda
        };

        // Verificar se já existe
        const existingIndex = existingResponses.findIndex(r => r.quizId === cardData.quizId);
        
        if (existingIndex >= 0) {
          // Atualizar existente
          updatedResponses[existingIndex] = newResponse;
          console.log(`🔄 [OfflineResponseService] Card ${cardData.quizId} atualizado`);
        } else {
          // Adicionar novo
          updatedResponses.push(newResponse);
          console.log(`➕ [OfflineResponseService] Card ${cardData.quizId} adicionado`);
        }
      }

      // Salvar todos os cards atualizados
      await AsyncStorage.setItem(
        `${CACHE_KEYS.RESPONSES}_${orderServiceId}`,
        JSON.stringify(updatedResponses)
      );

      console.log('✅ [OfflineResponseService] MÚLTIPLOS CARDS salvos com sucesso!', {
        orderServiceId,
        totalCards: updatedResponses.length,
        newCards: cardsData.length,
        timestamp
      });

    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao salvar múltiplos cards', {
        error: error instanceof Error ? error.message : 'Unknown error',
        orderServiceId,
        cardsCount: cardsData.length,
        timestamp: new Date().toISOString()
      });
    }
  }

  // 📊 NOVA FUNÇÃO: Obter estatísticas do cache
  static async getCacheStats(orderServiceId: number): Promise<{
    totalCards: number;
    syncedCards: number;
    unsyncedCards: number;
    lastUpdate: string | null;
  }> {
    try {
      const responses = await this.getResponses(orderServiceId);
      if (!responses) {
        return {
          totalCards: 0,
          syncedCards: 0,
          unsyncedCards: 0,
          lastUpdate: null
        };
      }

      const syncedCount = responses.filter(r => r.synced).length;
      const unsyncedCount = responses.filter(r => !r.synced).length;
      const lastUpdate = responses.length > 0 
        ? new Date(Math.max(...responses.map(r => r.timestamp))).toISOString()
        : null;

      return {
        totalCards: responses.length,
        syncedCards: syncedCount,
        unsyncedCards: unsyncedCount,
        lastUpdate
      };

    } catch (error) {
      console.error('❌ [OfflineResponseService] Erro ao obter estatísticas do cache', {
        error: error instanceof Error ? error.message : 'Unknown error',
        orderServiceId
      });
      return {
        totalCards: 0,
        syncedCards: 0,
        unsyncedCards: 0,
        lastUpdate: null
      };
    }
  }
}
export default OfflineResponseService;

