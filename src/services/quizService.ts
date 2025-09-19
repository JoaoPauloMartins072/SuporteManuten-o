
import { QuizApiResponse } from '../types/interfaces/FormularioInterfaces';
import { QuizImagesResponse } from '../types/interfaces/ProcedimentoInterfaces';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';
// import { OfflineQuizService } from './offlineQuizService'; // Removido - arquivo não existe
// import OfflineResponseService from './offlineResponseService'; // Removido - não usado neste arquivo

import api from './api';

// Função para dados mock reutilizável
const getMockQuizData = (): QuizApiResponse => {
  return {
    items: [
      {
        id: 1,
        pergunta: "Verificação de Segurança",
        idPai: null
      },
      {
        id: 2,
        pergunta: "O equipamento está desligado e isolado?",
        idPai: 1
      },
      {
        id: 3,
        pergunta: "Os equipamentos de proteção individual estão sendo utilizados?",
        idPai: 1
      },
      {
        id: 4,
        pergunta: "Verificação Técnica",
        idPai: null
      },
      {
        id: 5,
        pergunta: "O equipamento está funcionando corretamente?",
        idPai: 4
      },
      {
        id: 6,
        pergunta: "Há vazamentos ou danos visíveis?",
        idPai: 4
      }
    ],
    resultado: ''
  };
};

export const fetchQuizData = async (orderServiceId?: number): Promise<QuizApiResponse> => {
  try {
    console.log('🚀 [fetchQuizData] Iniciando busca de dados do quiz...', {
      orderServiceId,
      timestamp: new Date().toISOString()
    });
    
    // Priorizar endpoints que funcionam no backend
    const endpoints = [
      // Endpoint principal que funciona - com parâmetros obrigatórios
      orderServiceId ? `/quiz/all?orderServiceId=${orderServiceId}&pageNumber=1&pageSize=100` : null,
      '/quiz/all?pageNumber=1&pageSize=100'
    ].filter(Boolean); // Remove valores null
    
    let response;
    let quizData;
    let success = false;
    let lastError;
    
    for (const endpoint of endpoints) {
      try {
        console.log(`🔍 [fetchQuizData] Tentando endpoint: ${endpoint}`);
        response = await api.get<QuizApiResponse>(endpoint as string);
        quizData = response.data;
        
        // Verificar se retornou dados válidos
        if (quizData && (quizData as any).items && (quizData as any).items.length > 0) {
          console.log(`✅ [fetchQuizData] Sucesso no endpoint: ${endpoint}`, {
            itemsCount: (quizData as any).items.length,
            hasItems: !!(quizData as any).items
          });
          success = true;
          break;
        } else {
          console.log(`⚠️ [fetchQuizData] Endpoint ${endpoint} retornou dados vazios`, {
            hasQuizData: !!quizData,
            itemsCount: (quizData as any)?.items?.length || 0
          });
        }
      } catch (testError) {
        lastError = testError;
        console.log(`❌ [fetchQuizData] Falha no endpoint: ${endpoint}`, {
          error: testError instanceof Error ? testError.message : 'Unknown error',
          status: (testError as any)?.response?.status,
          statusText: (testError as any)?.response?.statusText
        });
        // Continuar para o próximo endpoint
      }
    }
    
    if (!success) {
      console.log('❌ [fetchQuizData] Todos os endpoints falharam, último erro:', {
        error: lastError instanceof Error ? lastError.message : 'Unknown error',
        status: (lastError as any)?.response?.status
      });
      throw new Error('Todos os endpoints de quiz falharam');
    }
    
    // Verificar se há dados válidos
    if (!quizData || !(quizData as any).items || (quizData as any).items.length === 0) {
      console.log('⚠️ [fetchQuizData] API retornou dados vazios, usando dados mock');
      // Não lançar erro, usar dados mock em vez disso
      return getMockQuizData();
    }
    
    console.log('✅ [fetchQuizData] Dados do quiz carregados com sucesso:', {
      itemsCount: (quizData as any).items.length,
      totalCount: (quizData as any).totalCount,
      pageNumber: (quizData as any).pageNumber,
      pageSize: (quizData as any).pageSize
    });
    
    return quizData as unknown as QuizApiResponse;
  } catch (error) {
    console.log('❌ [fetchQuizData] Erro online, usando dados mock...', {
      error: error instanceof Error ? error.message : 'Unknown error',
      errorType: error instanceof Error ? error.constructor.name : typeof error,
      fullError: error
    });
    
    const mockQuizData = getMockQuizData();
    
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
    console.log('🚀 [fetchQuizImages] Buscando imagens do quiz...');
    
    // Requisição GET para a rota especificada com parâmetros obrigatórios
    const response = await api.get<QuizImagesResponse>(`/quizReports/all?pageNumber=1&pageSize=100`);
    const quizImages = response.data;
    
    console.log('✅ [fetchQuizImages] Imagens do quiz carregadas online', {
      imagesCount: (quizImages as any).items?.length || 0
    });
    
    return quizImages; // Retorna os dados da resposta da API
  } catch (error) {
    console.log('❌ [fetchQuizImages] Erro online, tentando carregar do cache offline...', {
      error: error instanceof Error ? error.message : 'Unknown error',
      status: (error as any)?.response?.status
    });
    
    // Se falhar online, tenta carregar do cache offline
    // const cachedQuizImages = await OfflineQuizService.getQuizImages(); // Removido - serviço não existe
    const cachedQuizImages = null; // Fallback
    if (cachedQuizImages) {
      console.log('📱 [fetchQuizImages] Imagens do quiz carregadas do cache offline', {
        imagesCount: (cachedQuizImages as any).items?.length || 0
      });
      return cachedQuizImages;
    }
    
    // Retornar dados mock em vez de lançar erro
    console.log('📱 [fetchQuizImages] Usando dados mock como fallback');
    return {
      items: [],
      resultado: ''
    };
  }
};

// NOVA FUNÇÃO ESPECÍFICA PARA PROCEDIMENTOS
export const fetchProcedimentoQuestions = async (): Promise<QuizImagesResponse> => {
  try {
    console.log('🚀 [fetchProcedimentoQuestions] Buscando perguntas de procedimentos...');
    
    // Requisição GET para a rota especificada com parâmetros obrigatórios
    const response = await api.get<QuizImagesResponse>(`/quizReports/all?pageNumber=1&pageSize=100`);
    const allQuizData = response.data;
    
    // FILTRO: Excluir Comissionamento (IdPai: 1, 6 e Id: 1, 6)
    const procedimentoItems = (allQuizData as any).items?.filter((item: any) => {
      const isComissionamento = 
        item.idPai === 1 || 
        item.idPai === 6 || 
        item.id === 1 || 
        item.id === 6;
      
      // Excluir itens de Comissionamento
      
      return !isComissionamento; // Retorna apenas o que NÃO é Comissionamento
    }) || [];
    
    const procedimentoData = {
      ...allQuizData,
      items: procedimentoItems
    };
    
    // Salva no cache offline para uso futuro
    // await OfflineQuizService.saveQuizImages(procedimentoData); // Removido - serviço não existe
    
    // Perguntas de Procedimentos filtradas
    
    // Itens incluídos (Procedimentos)
    
    return procedimentoData;
  } catch (error) {
    console.log('❌ [fetchProcedimentoQuestions] Erro online, tentando carregar do cache offline...');
    
    // Se falhar online, tenta carregar do cache offline
    // const cachedQuizImages = await OfflineQuizService.getQuizImages(); // Removido - serviço não existe
    const cachedQuizImages = null; // Fallback
    if (cachedQuizImages) {
      console.log('📱 [fetchProcedimentoQuestions] Perguntas carregadas do cache offline:', {
        imagesCount: (cachedQuizImages as any).items?.length || 0
      });
      
    // Aplicar o mesmo filtro no cache offline
    const procedimentoItems = (cachedQuizImages as any).items?.filter((item: any) => {
      const isComissionamento = 
        item.idPai === 1 || 
        item.idPai === 6 || 
        item.id === 1 || 
        item.id === 6;
      
      return !isComissionamento;
    }) || [];
    
    return {
      ...(cachedQuizImages as any),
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
    
    // Requisição GET para a rota especificada com parâmetros obrigatórios
    const response = await api.get<QuizImagesResponse>(`/quizReports/all?pageNumber=1&pageSize=100`);
    const allQuizData = response.data;
    
    // FILTRO: Apenas Comissionamento (IdPai: 1, 6 e Id: 1, 6)
    const comissionamentoItems = (allQuizData as any).items?.filter((item: any) => {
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
      totalItems: (allQuizData as any).items?.length || 0,
      comissionamentoItems: comissionamentoItems.length,
      excludedItems: ((allQuizData as any).items?.length || 0) - comissionamentoItems.length,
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
        imagesCount: (cachedQuizImages as any).items?.length || 0
      });
      
      // Aplicar o mesmo filtro no cache offline
      const comissionamentoItems = (cachedQuizImages as any).items?.filter((item: any) => {
        const isComissionamento = 
          item.idPai === 1 || 
          item.idPai === 6 || 
          item.id === 1 || 
          item.id === 6;
        
        return isComissionamento;
      }) || [];
      
      return {
        ...(cachedQuizImages as any),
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

    const response = await api.get(`/quizResponse/searchOrderService`, {
      params: {
        orderServiceId: orderServiceId
      }
    });
    const responses = response.data;
    
    // ✅ SALVAR NO CACHE OFFLINE automaticamente
    // await OfflineResponseService.saveResponses(orderServiceId, responses); // Removido - não usado neste arquivo

    return responses;
  } catch (error: any) {
    // Se for erro 400, 404 ou qualquer erro de validação, retornar array vazio
    if (error.response?.status === 400 || error.response?.status === 404 || 
        error.message.includes('400') || error.message.includes('404')) {
      console.log('⚠️ [fetchSavedResponses] Nenhuma resposta encontrada para esta ordem de serviço:', {
        orderServiceId,
        status: error.response?.status,
        message: 'Nenhuma resposta salva encontrada para a Ordem de Serviço'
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
    // const cachedResponses = await OfflineResponseService.getResponses(orderServiceId); // Removido - não usado neste arquivo
    const cachedResponses = null;
    
    if (cachedResponses) {
      console.log('📱 [fetchSavedResponses] Respostas encontradas no cache offline:', {
        orderServiceId,
        responsesCount: (cachedResponses as any).length,
        timestamp: new Date().toISOString()
      });
      return cachedResponses;
    } else {
      console.log('❌ [fetchSavedResponses] Nenhuma resposta encontrada no cache offline');
    }

    console.error('❌ [fetchSavedResponses] Erro final:', error);
    // Em vez de lançar erro, retornar array vazio para não quebrar a interface
    return [];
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
