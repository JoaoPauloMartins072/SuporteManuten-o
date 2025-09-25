// src/services/quizResponseService.ts
import api from './api';
import { ImageBase64Data, ImageBase64Service } from './imageBase64Service';

const uriToBlob = async (uri: string): Promise<Blob> => {
  const response = await fetch(uri);
  const blob = await response.blob();
  return blob;
};

export const submitQuizResponse = async (
  orderServiceId: number,
  quizId: number,
  observacao: string,
  reprovacao: boolean,
  responseValue: string, // Renomeado para evitar conflito
  arquivosUri: string[],
  imagensBase64?: ImageBase64Data[] // NOVO: Parâmetro para imagens base64
): Promise<void> => {
  try {
    // Usar FormData com URIs (formato original que funciona)
    if (imagensBase64 && imagensBase64.length > 0) {
      console.log('📤 [QuizResponse] Enviando imagens via FormData:', {
        orderServiceId,
        quizId,
        imagesCount: imagensBase64.length
      });

      // Converter base64 de volta para URIs para FormData
      const arquivosUri = imagensBase64.map(img => ImageBase64Service.convertBase64ToUri(img.base64));

      // Usar os URIs convertidos no FormData
      const formData = new FormData();
      
      // Adicionar campos básicos
      formData.append("OrderServiceId", orderServiceId.toString());
      formData.append("QuizId", quizId.toString());
      formData.append("Observacao", observacao || 'N/A');
      formData.append("Reprovacao", reprovacao ? 'true' : 'false');
      formData.append("Response", responseValue);

      // Adicionar imagens como URIs no FormData
      for (const uri of arquivosUri) {
        try {
          const blob = await uriToBlob(uri);
          formData.append('Arquivos', blob, `image_${Date.now()}.jpg`);
        } catch (error) {
          console.error('❌ [QuizResponse] Erro ao converter URI para blob:', error);
        }
      }

      const apiResponse = await api.post('quizResponse/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (apiResponse.status === 201 || apiResponse.status === 200) {
        console.log('✅ [QuizResponse] Dados enviados com sucesso');
      } else {
        console.error('❌ [QuizResponse] Erro ao enviar dados:', apiResponse.status);
      }
    } else {
      // Fallback: usar FormData com URIs (compatibilidade)
      console.log('📤 [QuizResponse] Enviando com FormData (fallback)');

      const formData = new FormData();
      
      // Adicionando os campos ao FormData
      formData.append("OrderServiceId", orderServiceId.toString());
      formData.append("QuizId", quizId.toString());
      formData.append("Observacao", observacao || 'N/A');
      formData.append("Reprovacao", reprovacao ? 'true' : 'false');
      formData.append("Response", responseValue);
      

      arquivosUri.forEach(async (uri: string, index: number) => {
        const newImageUri = "file:///" + uri.split("file:/").join("");
        formData.append('Arquivos', {
          uri: newImageUri,
          type: 'image/jpeg',
          name: newImageUri.split("/").pop(),
        } as any);
      });

      const apiResponse = await api.post('quizResponse/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (apiResponse.status === 201 || apiResponse.status === 200) {
        console.log('✅ [QuizResponse] Dados enviados com sucesso');
      } else {
        console.error('❌ [QuizResponse] Erro ao enviar dados:', apiResponse.status);
      }
    }
  } catch (error: any) {
    console.error('❌ [QuizResponse] Erro ao enviar dados:', error.message);
    throw new Error('Falha ao enviar os dados ao servidor');
  }
};
