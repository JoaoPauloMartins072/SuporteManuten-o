//Referente ao comissionamento
import api from './api';

export const enviarRespostasComissionamento = async (ordemServicoId: number, respostas: any[]): Promise<void> => {
  try {
    // Inclui todos os campos necessários, usando um valor padrão
    const dadosFormatados = {
      ordemServicoId,
      ordemAssinada: false,
      checkListPreenchido: false,
      documentoFoto: false,
      instalacaoReportPadrao: false,
      testeFuncionamento: false,
      testeRun: false,
    };

    // Atualiza os valores dos campos conforme os dados do array 'respostas'
    respostas.forEach((resp) => {
      if (resp.id === 3 && resp.documentacao === 'OK') {
        dadosFormatados.ordemAssinada = true;
      }
      if (resp.id === 4 && resp.documentacao === 'OK') {
        dadosFormatados.checkListPreenchido = true;
      }
      if (resp.id === 5 && resp.documentacao === 'OK') {
        dadosFormatados.documentoFoto = true;
      }
      if (resp.id === 6 && resp.sNet === 'OK') {
        dadosFormatados.instalacaoReportPadrao = true;
      }
      if (resp.id === 7 && resp.sNet === 'OK') {
        dadosFormatados.testeFuncionamento = true;
      }
      if (resp.id === 8 && resp.sNet === 'OK') {
        dadosFormatados.testeRun = true;
      }
    });

    // Envia para a API
    const response = await api.post('/orderServiceResponse/create', dadosFormatados);
    console.log('Dados enviados:', dadosFormatados);
    console.log('Respostas enviadas com sucesso:', response.data);
  } catch (error) {
    console.error('Erro ao enviar respostas:', error);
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



export const fetchComissionamentoResponses = async (orderServiceId: number): Promise<any> => {
  try {
    const response = await api.get(`/orderServiceResponse/${orderServiceId}`);
    const data = response.data;

    console.log("Dados recebidos do backend:", data);

    return {
      1: data.instalacaoReportPadrao === true ? "OK" : data.instalacaoReportPadrao === false ? "N/OK" : "",
      2: data.checkListPreenchido === true ? "OK" : data.checkListPreenchido === false ? "N/OK" : "",
      3: data.documentoFoto === true ? "OK" : data.documentoFoto === false ? "N/OK" : "",
      4: data.ordemAssinada === true ? "OK" : data.ordemAssinada === false ? "N/OK" : "",
      5: data.testeRun === true ? "OK" : data.testeRun === false ? "N/OK" : "",
      6: data.testeFuncionamento === true ? "OK" : data.testeFuncionamento === false ? "N/OK" : "",
    };
  } catch (error) {
    console.error("Erro ao buscar respostas do backend:", error);
    throw new Error("Erro ao buscar respostas do Comissionamento");
  }
};
