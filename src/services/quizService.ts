
import { QuizApiResponse } from '../types/interfaces/FormularioInterfaces';
import { QuizImagesResponse } from '../types/interfaces/ProcedimentoInterfaces';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';
import { OfflineQuizService } from './offlineQuizService';

import api from './api';

export const fetchQuizData = async (): Promise<QuizApiResponse> => {
  console.log('🚀 [fetchQuizData] Iniciando busca das perguntas do quiz...');
  
  try {
    console.log('📡 [fetchQuizData] Tentando buscar online...');
    const response = await api.get<QuizApiResponse>(`/quiz/all?pageNumber=1&pageSize=40`);
    const quizData = response.data;
    
    console.log('✅ [fetchQuizData] Dados recebidos online:', {
      itemsCount: quizData.items?.length || 0,
      hasItems: !!quizData.items,
      timestamp: new Date().toISOString()
    });
    
    // Salva no cache offline para uso futuro
    console.log('💾 [fetchQuizData] Salvando no cache offline...');
    await OfflineQuizService.saveQuizData(quizData);
    console.log('✅ [fetchQuizData] Dados salvos no cache offline com sucesso!');
    
    return quizData;
  } catch (error) {
    console.log('❌ [fetchQuizData] Erro online, tentando carregar do cache offline...', {
      error: error instanceof Error ? error.message : 'Unknown error'
    });
    
    // Se falhar online, tenta carregar do cache offline
    console.log('📱 [fetchQuizData] Verificando cache offline...');
    const cachedQuizData = await OfflineQuizService.getQuizData();
    
    if (cachedQuizData) {
      console.log('📱 [fetchQuizData] Dados encontrados no cache offline:', {
        itemsCount: cachedQuizData.items?.length || 0,
        hasItems: !!cachedQuizData.items,
        timestamp: new Date().toISOString()
      });
      return cachedQuizData;
    } else {
      console.log('❌ [fetchQuizData] Nenhum dado encontrado no cache offline');
    }
    
    if (error instanceof Error) {
      console.error('❌ [fetchQuizData] Erro final:', error.message);
    }
    
    throw new Error('Erro ao buscar dados do quiz');
  }
};

export const fetchQuizImages = async (): Promise<QuizImagesResponse> => {
  try {
    // Requisição GET para a rota especificada
    const response = await api.get<QuizImagesResponse>(`/quizReports/all?PageNumber=1&PageSize=40`);
    const quizImages = response.data;
    
    // Salva no cache offline para uso futuro
    await OfflineQuizService.saveQuizImages(quizImages);
    
    console.log('✅ Imagens do quiz carregadas online e salvas offline', {
      imagesCount: quizImages.items?.length || 0
    });
    
    return quizImages; // Retorna os dados da resposta da API
  } catch (error) {
    console.log('❌ Erro online, tentando carregar do cache offline...');
    
    // Se falhar online, tenta carregar do cache offline
    const cachedQuizImages = await OfflineQuizService.getQuizImages();
    if (cachedQuizImages) {
      console.log('📱 Imagens do quiz carregadas do cache offline', {
        imagesCount: cachedQuizImages.items?.length || 0
      });
      return cachedQuizImages;
    }
    
    throw new Error('Erro ao buscar as imagens do quiz');
  }
};

export const fetchSavedResponses = async (orderServiceId: number): Promise<any> => {
  try {
    const response = await api.get(`/quizResponse/searchOrderService?orderServiceId=${orderServiceId}`);
    //console.log('Respostas salvas:', response.data); // Log da resposta da API
    return response.data; // Retorna os dados da resposta
  } catch (error) {
    console.error('Erro ao buscar respostas salvas:', error);
    throw new Error('Erro ao buscar respostas salvas');
  }
};

export const fetchQuizImageUrl = async (imageId: string): Promise<string> => {
  try {
    const response = await api.get(`/storage/image/${imageId}`, { responseType: 'blob' });
    if (response.status !== 200) {
      throw new Error(`Erro ao buscar imagem com ID: ${imageId}`);
    }
    //console.log(`Blob recebido para imageId ${imageId}:`, response.data); // Adicione este console log
    const imageUrl = URL.createObjectURL(response.data);
    //console.log(`URL gerada para imageId ${imageId}:`, imageUrl); // Adicione este console log
    return imageUrl;
  } catch (error) {
    console.error(`Erro ao buscar imagem com ID: ${imageId}`, error);
    throw new Error('Erro ao buscar a imagem');
  }
};
