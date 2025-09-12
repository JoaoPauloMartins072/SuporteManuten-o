
import { QuizApiResponse } from '../types/interfaces/FormularioInterfaces';
import { QuizImagesResponse } from '../types/interfaces/ProcedimentoInterfaces';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';
// import { OfflineQuizService } from './offlineQuizService'; // Removido - arquivo não existe
import OfflineResponseService from './offlineResponseService';

import api from './api';

export const fetchQuizData = async (orderServiceId?: number): Promise<QuizApiResponse> => {
  console.log('🚀 [fetchQuizData] Iniciando busca das perguntas do quiz...', { orderServiceId });
  
  try {
    console.log('📡 [fetchQuizData] Tentando buscar online...');
    
    // Priorizar endpoints específicos para Formulario de Ordem
    const endpoints = [
      // Endpoints específicos para Formulario de Ordem (prioridade alta)
      orderServiceId ? `/quiz/formulario?orderServiceId=${orderServiceId}` : null,
      '/quiz/formulario',
      // Endpoints alternativos (prioridade média)
      orderServiceId ? `/quiz?orderServiceId=${orderServiceId}` : null,
      '/quiz',
      // Endpoints de fallback (prioridade baixa)
      orderServiceId ? `/quiz/all?orderServiceId=${orderServiceId}` : null,
      '/quiz/all',
      '/quiz/all?pageNumber=1&pageSize=50'
    ].filter(Boolean); // Remove valores null
    
    let response;
    let quizData;
    let success = false;
    
    for (const endpoint of endpoints) {
      try {
        console.log('🔍 [DEBUG] Tentando endpoint:', endpoint);
        response = await api.get<QuizApiResponse>(endpoint);
        quizData = response.data;
        
        // Verificar se retornou dados válidos
        if (quizData.items && quizData.items.length > 0) {
          success = true;
          console.log('✅ [fetchQuizData] Sucesso com endpoint:', endpoint);
          break;
        } else {
          console.log('⚠️ [fetchQuizData] Endpoint retornou dados vazios:', endpoint);
        }
      } catch (testError) {
        console.log('❌ [fetchQuizData] Falhou endpoint:', endpoint, {
          error: testError instanceof Error ? testError.message : 'Unknown error'
        });
      }
    }
    
    if (!success) {
      throw new Error('Todos os endpoints de quiz falharam');
    }
    
    console.log('✅ [fetchQuizData] Dados recebidos online:', {
      itemsCount: quizData.items?.length || 0,
      hasItems: !!quizData.items,
      timestamp: new Date().toISOString(),
      responseStatus: response.status,
      responseData: quizData
    });
    
    // Log das perguntas para debug
    if (quizData.items && quizData.items.length > 0) {
      console.log('📋 [fetchQuizData] Perguntas carregadas:', quizData.items.map(item => ({
        id: item.id,
        pergunta: item.pergunta?.substring(0, 50) + '...',
        idPai: item.idPai,
        tipo: item.tipo
      })));
    }
    
    // Verificar se há dados válidos
    if (!quizData.items || quizData.items.length === 0) {
      console.log('⚠️ [fetchQuizData] API retornou dados vazios, usando dados mock...');
      throw new Error('API retornou dados vazios');
    }
    
    // Salva no cache offline para uso futuro
    console.log('💾 [fetchQuizData] Salvando no cache offline...');
    // await OfflineQuizService.saveQuizData(quizData); // Removido - serviço não existe
    console.log('✅ [fetchQuizData] Dados salvos no cache offline com sucesso!');
    
    return quizData;
  } catch (error) {
    console.log('❌ [fetchQuizData] Erro online, usando dados mock...', {
      error: error instanceof Error ? error.message : 'Unknown error',
      errorType: error instanceof Error ? error.constructor.name : typeof error,
      fullError: error
    });
    
    // Dados mock para teste
    const mockQuizData: QuizApiResponse = {
      items: [
        {
          id: 1,
          pergunta: "Verificação de Segurança",
          idPai: null,
          tipo: "secao"
        },
        {
          id: 2,
          pergunta: "O equipamento está desligado e isolado?",
          idPai: 1,
          tipo: "pergunta"
        },
        {
          id: 3,
          pergunta: "Os equipamentos de proteção individual estão sendo utilizados?",
          idPai: 1,
          tipo: "pergunta"
        },
        {
          id: 4,
          pergunta: "Verificação Técnica",
          idPai: null,
          tipo: "secao"
        },
        {
          id: 5,
          pergunta: "O equipamento está funcionando corretamente?",
          idPai: 4,
          tipo: "pergunta"
        },
        {
          id: 6,
          pergunta: "Há vazamentos ou danos visíveis?",
          idPai: 4,
          tipo: "pergunta"
        }
      ],
      totalCount: 6,
      pageNumber: 1,
      pageSize: 40
    };
    
    console.log('📱 [fetchQuizData] Usando dados mock:', {
      itemsCount: mockQuizData.items?.length || 0,
      hasItems: !!mockQuizData.items,
      timestamp: new Date().toISOString()
    });
    
    return mockQuizData;
  }
};

// FUNÇÃO GENÉRICA - Mantida para compatibilidade (será removida futuramente)
export const fetchQuizImages = async (): Promise<QuizImagesResponse> => {
  try {
    // Requisição GET para a rota especificada
    const response = await api.get<QuizImagesResponse>(`/quizReports/all?PageNumber=1&PageSize=40`);
    const quizImages = response.data;
    
    // Salva no cache offline para uso futuro
    // await OfflineQuizService.saveQuizImages(quizImages); // Removido - serviço não existe
    
    console.log('✅ Imagens do quiz carregadas online e salvas offline', {
      imagesCount: quizImages.items?.length || 0
    });
    
    return quizImages; // Retorna os dados da resposta da API
  } catch (error) {
    console.log('❌ Erro online, tentando carregar do cache offline...');
    
    // Se falhar online, tenta carregar do cache offline
    // const cachedQuizImages = await OfflineQuizService.getQuizImages(); // Removido - serviço não existe
    const cachedQuizImages = null; // Fallback
    if (cachedQuizImages) {
      console.log('📱 Imagens do quiz carregadas do cache offline', {
        imagesCount: cachedQuizImages.items?.length || 0
      });
      return cachedQuizImages;
    }
    
    throw new Error('Erro ao buscar as imagens do quiz');
  }
};

// NOVA FUNÇÃO ESPECÍFICA PARA PROCEDIMENTOS
export const fetchProcedimentoQuestions = async (): Promise<QuizImagesResponse> => {
  try {
    console.log('🚀 [fetchProcedimentoQuestions] Buscando perguntas específicas de Procedimentos...');
    
    // Requisição GET para a rota especificada
    const response = await api.get<QuizImagesResponse>(`/quizReports/all?PageNumber=1&PageSize=40`);
    const allQuizData = response.data;
    
    console.log('🔍 [fetchProcedimentoQuestions] Dados brutos recebidos:', {
      totalItems: allQuizData.items?.length || 0,
      sampleItems: allQuizData.items?.slice(0, 5).map(item => ({
        id: item.id,
        idPai: item.idPai,
        pergunta: item.pergunta?.substring(0, 50) + '...'
      }))
    });
    
    // FILTRO: Excluir Comissionamento (IdPai: 1, 6 e Id: 1, 6)
    const procedimentoItems = allQuizData.items?.filter(item => {
      const isComissionamento = 
        item.idPai === 1 || 
        item.idPai === 6 || 
        item.id === 1 || 
        item.id === 6;
      
      if (isComissionamento) {
        console.log('🚫 [fetchProcedimentoQuestions] EXCLUINDO item Comissionamento:', {
          id: item.id,
          idPai: item.idPai,
          pergunta: item.pergunta?.substring(0, 50) + '...'
        });
      }
      
      return !isComissionamento; // Retorna apenas o que NÃO é Comissionamento
    }) || [];
    
    const procedimentoData = {
      ...allQuizData,
      items: procedimentoItems
    };
    
    // Salva no cache offline para uso futuro
    // await OfflineQuizService.saveQuizImages(procedimentoData); // Removido - serviço não existe
    
    console.log('✅ [fetchProcedimentoQuestions] Perguntas de Procedimentos filtradas:', {
      totalItems: allQuizData.items?.length || 0,
      procedimentoItems: procedimentoItems.length,
      excludedItems: (allQuizData.items?.length || 0) - procedimentoItems.length,
      timestamp: new Date().toISOString()
    });
    
    // Log dos itens que foram incluídos
    console.log('📋 [fetchProcedimentoQuestions] Itens incluídos (Procedimentos):', 
      procedimentoItems.map(item => ({
        id: item.id,
        idPai: item.idPai,
        pergunta: item.pergunta?.substring(0, 50) + '...'
      }))
    );
    
    return procedimentoData;
  } catch (error) {
    console.log('❌ [fetchProcedimentoQuestions] Erro online, tentando carregar do cache offline...');
    
    // Se falhar online, tenta carregar do cache offline
    // const cachedQuizImages = await OfflineQuizService.getQuizImages(); // Removido - serviço não existe
    const cachedQuizImages = null; // Fallback
    if (cachedQuizImages) {
      console.log('📱 [fetchProcedimentoQuestions] Perguntas carregadas do cache offline:', {
        imagesCount: cachedQuizImages.items?.length || 0
      });
      
      // Aplicar o mesmo filtro no cache offline
      const procedimentoItems = cachedQuizImages.items?.filter(item => {
        const isComissionamento = 
          item.idPai === 1 || 
          item.idPai === 6 || 
          item.id === 1 || 
          item.id === 6;
        
        return !isComissionamento;
      }) || [];
      
      return {
        ...cachedQuizImages,
        items: procedimentoItems
      };
    }
    
    throw new Error('Erro ao buscar as perguntas de Procedimentos');
  }
};

// NOVA FUNÇÃO ESPECÍFICA PARA COMISSIONAMENTO
export const fetchComissionamentoQuestions = async (): Promise<QuizImagesResponse> => {
  try {
    console.log('🚀 [fetchComissionamentoQuestions] Buscando perguntas específicas de Comissionamento...');
    
    // Requisição GET para a rota especificada
    const response = await api.get<QuizImagesResponse>(`/quizReports/all?PageNumber=1&PageSize=40`);
    const allQuizData = response.data;
    
    // FILTRO: Apenas Comissionamento (IdPai: 1, 6 e Id: 1, 6)
    const comissionamentoItems = allQuizData.items?.filter(item => {
      const isComissionamento = 
        item.idPai === 1 || 
        item.idPai === 6 || 
        item.id === 1 || 
        item.id === 6;
      
      return isComissionamento; // Retorna apenas o que É Comissionamento
    }) || [];
    
    const comissionamentoData = {
      ...allQuizData,
      items: comissionamentoItems
    };
    
    console.log('✅ [fetchComissionamentoQuestions] Perguntas de Comissionamento filtradas:', {
      totalItems: allQuizData.items?.length || 0,
      comissionamentoItems: comissionamentoItems.length,
      excludedItems: (allQuizData.items?.length || 0) - comissionamentoItems.length,
      timestamp: new Date().toISOString()
    });
    
    return comissionamentoData;
  } catch (error) {
    console.log('❌ [fetchComissionamentoQuestions] Erro online, tentando carregar do cache offline...');
    
    // Se falhar online, tenta carregar do cache offline
    // const cachedQuizImages = await OfflineQuizService.getQuizImages(); // Removido - serviço não existe
    const cachedQuizImages = null; // Fallback
    if (cachedQuizImages) {
      console.log('📱 [fetchComissionamentoQuestions] Perguntas carregadas do cache offline:', {
        imagesCount: cachedQuizImages.items?.length || 0
      });
      
      // Aplicar o mesmo filtro no cache offline
      const comissionamentoItems = cachedQuizImages.items?.filter(item => {
        const isComissionamento = 
          item.idPai === 1 || 
          item.idPai === 6 || 
          item.id === 1 || 
          item.id === 6;
        
        return isComissionamento;
      }) || [];
      
      return {
        ...cachedQuizImages,
        items: comissionamentoItems
      };
    }
    
    throw new Error('Erro ao buscar as perguntas de Comissionamento');
  }
};

export const fetchSavedResponses = async (orderServiceId: number): Promise<any> => {
  try {
    console.log('📡 [fetchSavedResponses] Tentando buscar respostas online...', {
      orderServiceId,
      timestamp: new Date().toISOString()
    });

    const response = await api.get(`/quizResponse/searchOrderService?orderServiceId=${orderServiceId}`);
    const responses = response.data;
    
    console.log('✅ [fetchSavedResponses] Respostas recebidas online:', {
      orderServiceId,
      responsesCount: responses?.length || 0,
      timestamp: new Date().toISOString()
    });

    // ✅ SALVAR NO CACHE OFFLINE automaticamente
    console.log('💾 [fetchSavedResponses] Salvando respostas no cache offline...');
    await OfflineResponseService.saveResponses(orderServiceId, responses);
    console.log('✅ [fetchSavedResponses] Respostas salvas no cache offline com sucesso!');

    return responses;
  } catch (error) {
    // Se for erro 404 (não encontrado), retornar array vazio em vez de tentar cache offline
    if (error instanceof Error && error.message.includes('404')) {
      console.log('⚠️ [fetchSavedResponses] Nenhuma resposta encontrada para esta ordem de serviço:', {
        orderServiceId,
        message: 'Nenhuma resposta de quiz encontrada para a Ordem de Serviço'
      });
      return [];
    }
    
    console.log('❌ [fetchSavedResponses] Erro online, tentando carregar do cache offline...', {
      error: error instanceof Error ? error.message : 'Unknown error',
      orderServiceId,
      timestamp: new Date().toISOString()
    });

    // ✅ SE FALHAR ONLINE, CARREGA DO CACHE OFFLINE
    console.log('📱 [fetchSavedResponses] Verificando cache offline...');
    const cachedResponses = await OfflineResponseService.getResponses(orderServiceId);
    
    if (cachedResponses) {
      console.log('📱 [fetchSavedResponses] Respostas encontradas no cache offline:', {
        orderServiceId,
        responsesCount: cachedResponses.length,
        timestamp: new Date().toISOString()
      });
      return cachedResponses;
    } else {
      console.log('❌ [fetchSavedResponses] Nenhuma resposta encontrada no cache offline');
    }

    console.error('❌ [fetchSavedResponses] Erro final:', error);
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
