
//Referente ao comissionamento
import api from './api';
import mime from "mime";

export const enviarRespostasComissionamento = async (ordemServicoId: number, dados: any): Promise<void> => {
  try {
    const response = await api.post('/orderServiceResponse/create', dados);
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
      formData.append("QuizReportId", resposta.quizReportId.toString());
      formData.append("Observacao", resposta.observacao || '');

      resposta.arquivos.forEach(async (uri: string, index: number) => {
        const newImageUri = "file:///" + uri.split("file:/").join("");
        formData.append('Arquivos', {
          uri: newImageUri,
          type: mime.getType(newImageUri),
          name: newImageUri.split("/").pop(),
        } as any); // Ignora o erro de tipo aqui
      });

      const response = await api.post('/quizReportResponses/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      console.log('Dados enviados com sucesso:', response.data);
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

export const fetchQuizResponsesProcedimento = async (orderServiceId: number) => {
  try {
      // Mudança para GET e usando como query parameter
      const response = await api.get(`/quizReportResponses`, {
          params: {
              orderServiceId: orderServiceId,
          }
      });

      return response.data;
  } catch (error) {
      console.error('Erro ao buscar respostas do quiz:', error);
      throw error;
  }
};


export const fetchComissionamentoResponses = async (orderServiceId: number): Promise<any> => {
  try {
    const response = await api.get(`/orderServiceResponse/${orderServiceId}`);
    const data = response.data;

    // Transformar os dados recebidos no formato necessário para os pickers, ignorando os campos que são títulos (1 e 6)
    return {
      2: data.instalacaoReportPadrao === true ? "OK" : data.instalacaoReportPadrao === false ? "N/OK" : "",
      3: data.checkListPreenchido === true ? "OK" : data.checkListPreenchido === false ? "N/OK" : "",
      4: data.documentoFoto === true ? "OK" : data.documentoFoto === false ? "N/OK" : "",
      5: data.ordemAssinada === true ? "OK" : data.ordemAssinada === false ? "N/OK" : "",
      7: data.testeFuncionamento === true ? "OK" : data.testeFuncionamento === false ? "N/OK" : "",
      8: data.testeRun === true ? "OK" : data.testeRun === false ? "N/OK" : "",
    };
  } catch (error) {
    console.error("Erro ao buscar respostas do backend:", error);
    throw new Error("Erro ao buscar respostas do Comissionamento");
  }
};


