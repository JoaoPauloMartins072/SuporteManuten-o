import AsyncStorage from '@react-native-async-storage/async-storage';
import { QuizApiResponse } from '../types/interfaces/FormularioInterfaces';
import { QuizImagesResponse } from '../types/interfaces/ProcedimentoInterfaces';

const CACHE_KEYS = {
  QUIZ_DATA: 'offline_quiz_data',
  QUIZ_IMAGES: 'offline_quiz_images',
  QUIZ_LAST_SYNC: 'offline_quiz_last_sync',
};

export class OfflineQuizService {
  // Salva as perguntas do quiz offline
  static async saveQuizData(quizData: QuizApiResponse): Promise<void> {
    console.log('💾 [OfflineQuizService] Iniciando salvamento das perguntas offline...', {
      itemsCount: quizData.items?.length || 0,
      hasItems: !!quizData.items
    });
    
    try {
      const quizDataJson = JSON.stringify(quizData);
      console.log('💾 [OfflineQuizService] Dados serializados, tamanho:', quizDataJson.length);
      
      await AsyncStorage.setItem(CACHE_KEYS.QUIZ_DATA, quizDataJson);
      await AsyncStorage.setItem(CACHE_KEYS.QUIZ_LAST_SYNC, new Date().toISOString());
      
      console.log('✅ [OfflineQuizService] Perguntas do quiz salvas offline com sucesso!', {
        itemsCount: quizData.items?.length || 0,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.log('❌ [OfflineQuizService] Erro ao salvar perguntas do quiz offline', {
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      });
      throw error; // Re-throw para o chamador saber que falhou
    }
  }

  // Carrega as perguntas do quiz do cache offline
  static async getQuizData(): Promise<QuizApiResponse | null> {
    console.log('📱 [OfflineQuizService] Verificando cache offline das perguntas...');
    
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEYS.QUIZ_DATA);
      console.log('📱 [OfflineQuizService] Dados encontrados no AsyncStorage:', {
        hasData: !!cached,
        dataLength: cached?.length || 0
      });
      
      if (cached) {
        console.log('📱 [OfflineQuizService] Deserializando dados do cache...');
        const quizData = JSON.parse(cached) as QuizApiResponse;
        
        console.log('📱 [OfflineQuizService] Perguntas do quiz carregadas do cache offline com sucesso!', {
          itemsCount: quizData.items?.length || 0,
          hasItems: !!quizData.items,
          timestamp: new Date().toISOString()
        });
        
        return quizData;
      } else {
        console.log('📱 [OfflineQuizService] Nenhum dado encontrado no cache offline');
      }
      return null;
    } catch (error) {
      console.log('❌ [OfflineQuizService] Erro ao carregar perguntas do quiz do cache offline', {
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      });
      return null;
    }
  }

  // Salva as imagens do quiz offline
  static async saveQuizImages(quizImages: QuizImagesResponse): Promise<void> {
    try {
      await AsyncStorage.setItem(CACHE_KEYS.QUIZ_IMAGES, JSON.stringify(quizImages));
      
      console.log('✅ Imagens do quiz salvas offline', {
        imagesCount: quizImages.items?.length || 0,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.log('❌ Erro ao salvar imagens do quiz offline', {
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      });
    }
  }

  // Carrega as imagens do quiz do cache offline
  static async getQuizImages(): Promise<QuizImagesResponse | null> {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEYS.QUIZ_IMAGES);
      if (cached) {
        const quizImages = JSON.parse(cached) as QuizImagesResponse;
        console.log('📱 Imagens do quiz carregadas do cache offline', {
          imagesCount: quizImages.items?.length || 0,
          timestamp: new Date().toISOString()
        });
        return quizImages;
      }
      return null;
    } catch (error) {
      console.log('❌ Erro ao carregar imagens do quiz do cache offline', {
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      });
      return null;
    }
  }

  // Verifica se há dados offline disponíveis
  static async hasOfflineData(): Promise<boolean> {
    try {
      const quizData = await AsyncStorage.getItem(CACHE_KEYS.QUIZ_DATA);
      return quizData !== null;
    } catch {
      return false;
    }
  }

  // Obtém informações sobre o cache
  static async getCacheInfo(): Promise<{
    hasQuizData: boolean;
    hasQuizImages: boolean;
    lastSync: string | null;
  }> {
    try {
      const quizData = await AsyncStorage.getItem(CACHE_KEYS.QUIZ_DATA);
      const quizImages = await AsyncStorage.getItem(CACHE_KEYS.QUIZ_IMAGES);
      const lastSync = await AsyncStorage.getItem(CACHE_KEYS.QUIZ_LAST_SYNC);
      
      return {
        hasQuizData: quizData !== null,
        hasQuizImages: quizImages !== null,
        lastSync,
      };
    } catch {
      return {
        hasQuizData: false,
        hasQuizImages: false,
        lastSync: null,
      };
    }
  }

  // Limpa todos os dados offline
  static async clearCache(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const offlineKeys = keys.filter(key => 
        key.startsWith(CACHE_KEYS.QUIZ_DATA) ||
        key.startsWith(CACHE_KEYS.QUIZ_IMAGES) ||
        key === CACHE_KEYS.QUIZ_LAST_SYNC
      );
      
      await AsyncStorage.multiRemove(offlineKeys);
      
      console.log('🗑️ Cache offline do quiz limpo', {
        keysRemoved: offlineKeys.length,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.log('❌ Erro ao limpar cache offline do quiz', {
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      });
    }
  }
}
