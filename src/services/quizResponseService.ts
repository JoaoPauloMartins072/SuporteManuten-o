// src/services/quizResponseService.ts
import api from './api';
import mime from "mime";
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
    console.log('🔍 [quizResponseService] DEBUG - Parâmetros recebidos:', {
      orderServiceId,
      quizId,
      observacao,
      reprovacao,
      responseValue,
      arquivosUriCount: arquivosUri.length,
      imagensBase64Count: imagensBase64?.length || 0,
      imagensBase64: imagensBase64
    });

    // Usar FormData com URIs (formato original que funciona)
    if (imagensBase64 && imagensBase64.length > 0) {
      console.log('📤 [quizResponseService] Convertendo base64 para URIs e enviando com FormData:', {
        orderServiceId,
        quizId,
        imagesCount: imagensBase64.length
      });

      // Converter base64 de volta para URIs para FormData
      const arquivosUri = imagensBase64.map(img => ImageBase64Service.convertBase64ToUri(img.base64));
      
      console.log('📤 [quizResponseService] URIs convertidos:', {
        arquivosUri,
        count: arquivosUri.length
      });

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
          console.log('📤 [quizResponseService] Imagem adicionada ao FormData:', {
            uri: uri.substring(0, 50) + '...',
            blobSize: blob.size,
            blobType: blob.type
          });
        } catch (error) {
          console.error('❌ [quizResponseService] Erro ao converter URI para blob:', {
            uri: uri.substring(0, 50) + '...',
            error
          });
        }
      }

      // Log detalhado do FormData antes do envio
      console.log('📤 [quizResponseService] FormData preparado:', {
        orderServiceId: orderServiceId,
        orderServiceIdType: typeof orderServiceId,
        quizId: quizId,
        quizIdType: typeof quizId,
        observacao: observacao,
        observacaoType: typeof observacao,
        reprovacao: reprovacao,
        reprovacaoType: typeof reprovacao,
        responseValue: responseValue,
        responseValueType: typeof responseValue,
        arquivosCount: arquivosUri.length
      });
      
      // Log dos valores exatos que serão enviados
      console.log('📤 [quizResponseService] Valores exatos do FormData:');
      for (const [key, value] of formData.entries()) {
        console.log(`  ${key}: "${value}" (${typeof value})`);
      }

      const apiResponse = await api.post('quizResponse/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (apiResponse.status === 201 || apiResponse.status === 200) {
        console.log('✅ [quizResponseService] Dados enviados com FormData + URIs convertidos:', apiResponse.data);
      } else {
        console.error('❌ [quizResponseService] Erro ao enviar dados:', {
          status: apiResponse.status,
          statusText: apiResponse.statusText,
          data: apiResponse.data
        });
      }
    } else {
      // Fallback: usar FormData com URIs (compatibilidade)
      console.log('📤 [quizResponseService] Enviando com FormData (fallback):', {
        orderServiceId,
        quizId,
        arquivosCount: arquivosUri.length
      });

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
          type: mime.getType(newImageUri),
          name: newImageUri.split("/").pop(),
        } as any);
      });

      const apiResponse = await api.post('quizResponse/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (apiResponse.status === 201 || apiResponse.status === 200) {
        console.log('✅ [quizResponseService] Dados enviados com FormData:', apiResponse.data);
      } else {
        console.error('❌ [quizResponseService] Erro ao enviar dados:', apiResponse.status);
      }
    }
  } catch (error: any) {
    console.error('❌ [quizResponseService] Erro ao enviar dados:', {
      error,
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      statusText: error.response?.statusText
    });
    throw new Error('Falha ao enviar os dados ao servidor');
  }
};
