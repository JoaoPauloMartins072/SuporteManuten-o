// src/services/quizResponseService.ts
import api from './api';
import mime from "mime";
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
  arquivosUri: string[]
): Promise<void> => {
  try {
    const formData = new FormData();
    
    // // Adicionando os campos ao FormData
    formData.append("OrderServiceId", orderServiceId.toString());
    formData.append("QuizId", quizId.toString());
    formData.append("Observacao", observacao || '');
    formData.append("Reprovacao", reprovacao ? 'true' : 'false');
    formData.append("Response", responseValue); // Usando a nova variável

    arquivosUri.forEach(async (uri: string, index: number) => {
      const newImageUri = "file:///" + uri.split("file:/").join("");
      formData.append('Arquivos', {
        uri: newImageUri,
        type: mime.getType(newImageUri),
        name: newImageUri.split("/").pop(),
      } as any); // Ignora o erro de tipo aqui
    });

    const apiResponse = await api.post('quizResponse/create', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (apiResponse.status === 201 || apiResponse.status === 200) {
      console.log('Dados enviados com sucesso:', apiResponse.data, apiResponse.data.imagemUrl);
    } else {
      console.error('Erro ao enviar dados:', apiResponse.status);
    }
  } catch (error) {
    console.error('Erro ao enviar dados:', error);
    throw new Error('Falha ao enviar os dados ao servidor');
  }
};
