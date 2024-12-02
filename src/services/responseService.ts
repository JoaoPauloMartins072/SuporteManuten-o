//Referente ao comissionamento
import api from './api';

// export const enviarRespostasComissionamento = async (ordemServicoId: number, respostas: any[]): Promise<void> => {
//   try {
//     const dadosFormatados = {
//       ordemServicoId,
//       ordemAssinada: respostas.some((resp) => resp.id === 3 && resp.documentacao === 'OK'),
//       checkListPreenchido: respostas.some((resp) => resp.id === 4 && resp.documentacao === 'OK'),
//       documentoFoto: respostas.some((resp) => resp.id === 5 && resp.documentacao === 'OK'),
//       testeRun: respostas.some((resp) => resp.id === 7 && resp.sNet === 'OK'),
//     };

//     const response = await api.post('/orderServiceResponse/create', dadosFormatados);
//     console.log('Respostas enviadas com sucesso:', response.data);
//   } catch (error) {
//     console.error('Erro ao enviar respostas:', error);
//     throw error;
//   }
// };

export const enviarRespostasComissionamento = async (orderServiceId: number, respostas: any[]): Promise<void> => {
  try {
    const formattedData = {
      orderServiceId,
      respostas: respostas.map((resposta) => ({
        quizId: resposta.id,
        observacao: resposta.comentario,
        documentacao: resposta.documentacao,
        sNet: resposta.sNet,
      })),
    };

    const response = await api.post('/comissionamentoResponses/create', formattedData);
    console.log('Respostas do Comissionamento enviadas com sucesso:', response.data);
  } catch (error) {
    console.error('Erro ao enviar respostas do Comissionamento:', error);
    throw error;
  }
};


export const enviarRespostasQuiz = async (orderServiceId: number, respostas: any[]): Promise<void> => {
  try {
    for (const resposta of respostas) {
      const formData = new FormData();
      formData.append("OrderServiceId", orderServiceId.toString());
      formData.append("QuizReportId", resposta.QuizReportId.toString());
      formData.append("Observacao", resposta.observacao || '');

      resposta.Arquivos.forEach((arquivo: File | Blob, index: number) => {
        formData.append(`Arquivos`, arquivo, `image${index}.jpg`);
      });

      const response = await api.post('/quizReportResponses/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      console.log('Resposta para QuizReportId', resposta.QuizReportId, ':', response.data);
    }
  } catch (error) {
    console.error('Erro ao enviar respostas:', error);
    throw error;
  }
};

export const fetchQuizReportResponses = async (orderServiceId: number) => {
  try {
    const response = await api.get(`/quizReportResponses/${orderServiceId}`);
    return response.data; // Certifique-se de que o backend retorna as respostas no formato correto
  } catch (error) {
    console.error('Erro ao buscar respostas:', error);
    throw error;
  }
};

export const fetchComissionamentoResponses = async (orderServiceId: number): Promise<any[]> => {
  try {
    const response = await api.get(`/quizReportResponses/searchOrderService?orderServiceId=${orderServiceId}`);
    console.log('Respostas do Comissionamento:', response.data);
    return response.data; // Certifique-se de que o backend retorna as respostas no formato esperado
  } catch (error) {
    console.error('Erro ao buscar respostas do Comissionamento:', error);
    throw new Error('Erro ao buscar respostas do Comissionamento');
  }
};
