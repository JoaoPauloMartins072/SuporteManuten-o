// src/services/quizResponseService.ts
import api from './api';

export const submitQuizResponse = async (
  orderServiceId: number,
  quizId: number,
  observacao: string,
  reprovacao: boolean,
  responseValue: string, // Renomeado para evitar conflito
  arquivos: (File | Blob)[]
): Promise<void> => {
  try {
    const formData = new FormData();
    
    // Adicionando os campos ao FormData
    formData.append("OrderServiceId", orderServiceId.toString());
    formData.append("QuizId", quizId.toString());
    formData.append("Observacao", observacao || '');
    formData.append("Reprovacao", reprovacao ? 'true' : 'false');
    formData.append("Response", responseValue); // Usando a nova variável

    // Itera sobre cada arquivo em Arquivos (sempre um array)
    arquivos.forEach((arquivo: File | Blob, index: number) => {
      const fileBlob = arquivo as Blob;
      formData.append(`arquivos`, fileBlob, `arquivo.jpg`); // Você pode ajustar o nome do arquivo conforme necessário
    });

    formData.append('Arquivo', arquivos[0]); // Adiciona o primeiro arquivo como 'arquivo'

    for (const [key, value] of formData.entries()) {
      if (value instanceof File || value instanceof Blob) {
        console.log(`${key}: ${value.name || 'Blob sem nome'}`); // Mostra o nome do arquivo, se disponível
      } else {
        console.log(`${key}: ${value}`); // Mostra outros campos normalmente
      }
    }
    const apiResponse = await api.post('/quizResponse/create', formData, { // Renomeado para evitar conflito
      headers: {
        'Content-Type': 'multipart/form-data'
      }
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
