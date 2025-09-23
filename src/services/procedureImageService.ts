import api from './api';

export interface ProcedureImage {
  id: number;
  quizReportResponseId: number;
  imagemUrl: string;
  createdAt: string;
}

export const fetchProcedureImages = async (orderServiceId: number): Promise<ProcedureImage[]> => {
  try {
    console.log('🖼️ [ProcedureImageService] Buscando imagens de procedimento para orderServiceId:', orderServiceId);
    
    // Tentar primeiro o endpoint específico para procedimentos
    try {
      const response = await api.get(`/quizReportResponseImagens`, {
        params: {
          orderServiceId: orderServiceId, // Enviando como int (backend espera int)
        }
      });
      
      console.log('🖼️ [ProcedureImageService] Imagens de procedimento carregadas:', response.data);
      return response.data || [];
    } catch (endpointError) {
      console.log('⚠️ [ProcedureImageService] Endpoint específico falhou, tentando endpoint genérico:', endpointError instanceof Error ? endpointError.message : String(endpointError));
      
      // Fallback: usar o endpoint genérico de imagens
      const response = await api.get(`/quizResponseImagens`, {
        params: {
          orderServiceId: orderServiceId, // Enviando como int (backend espera int)
        }
      });
      
      console.log('🖼️ [ProcedureImageService] Imagens carregadas via endpoint genérico:', response.data);
      return response.data || [];
    }
  } catch (error) {
    console.error('❌ [ProcedureImageService] Erro ao buscar imagens de procedimento:', error);
    return [];
  }
};

export const fetchProcedureImageUrl = async (imageId: number): Promise<string> => {
  try {
    const response = await api.get(`/storage/image/${imageId}`, { 
      responseType: 'blob' 
    });
    
    if (response.status !== 200) {
      throw new Error(`Erro ao buscar imagem com ID: ${imageId}`);
    }
    
    const blob = response.data;
    const url = URL.createObjectURL(blob);
    
    console.log('🖼️ [ProcedureImageService] URL da imagem gerada:', imageId);
    return url;
  } catch (error) {
    console.error('❌ [ProcedureImageService] Erro ao buscar URL da imagem:', error);
    throw error;
  }
};

export const fetchProcedureImageByUrl = async (imageUrl: string): Promise<string> => {
  try {
    console.log('🖼️ [ProcedureImageService] Carregando imagem por URL:', imageUrl);
    
    // Se a URL já é uma URL válida, retornar diretamente
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://') || imageUrl.startsWith('data:')) {
      console.log('🖼️ [ProcedureImageService] URL já é válida, retornando diretamente');
      return imageUrl;
    }
    
    // Se é apenas um ID, construir a URL completa da API
    const fullUrl = `https://alltec-api.ibasolutions.com.br/alltec/api/storage/image/${imageUrl}`;
    console.log('🖼️ [ProcedureImageService] Construindo URL completa:', fullUrl);
    
    // Tentar carregar via fetch
    const response = await fetch(fullUrl);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    
    console.log('🖼️ [ProcedureImageService] Imagem carregada e convertida para blob URL');
    return url;
  } catch (error) {
    console.error('❌ [ProcedureImageService] Erro ao carregar imagem por URL:', error);
    // Em caso de erro, retornar a URL original
    console.log('⚠️ [ProcedureImageService] Retornando URL original como fallback');
    return imageUrl;
  }
};
