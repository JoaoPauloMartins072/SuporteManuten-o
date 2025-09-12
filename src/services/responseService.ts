import api from './api';
import mime from "mime";

export const enviarRespostasComissionamento = async (ordemServicoId: number, dados: any): Promise<void> => {
  try {
    console.log('📤 [enviarRespostasComissionamento] Dados recebidos:', { ordemServicoId, dados });
    console.log('📤 [enviarRespostasComissionamento] Chaves dos dados:', Object.keys(dados));
    
    // Mapear as respostas para os campos booleanos da tabela OrdemServicoResponse
    // Vamos usar os IDs reais que estão sendo enviados
    const requestData = {
      ordemServicoId: ordemServicoId,
      // Mapear baseado nos IDs reais que estão sendo enviados
      instalacaoReportPadrao: dados[2] === 'OK' || false,
      checkListPreenchido: dados[3] === 'OK' || false,
      documentoFoto: dados[4] === 'OK' || false,
      ordemAssinada: dados[5] === 'OK' || false,
      testeRun: dados[7] === 'OK' || false,
      testeFuncionamento: dados[8] === 'OK' || false
    };
    
    console.log('📤 [enviarRespostasComissionamento] Dados mapeados:', requestData);
    console.log('📤 [enviarRespostasComissionamento] Endpoint: /orderServiceResponse/create');
    
    const response = await api.post('/orderServiceResponse/create', requestData);
    console.log('✅ [enviarRespostasComissionamento] Respostas enviadas com sucesso:', response.data);
  } catch (error) {
    console.error('❌ [enviarRespostasComissionamento] Erro ao enviar respostas:', error);
    console.error('❌ [enviarRespostasComissionamento] Detalhes do erro:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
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

      // CORREÇÃO: Só processar arquivos se existirem
      if (resposta.arquivos && resposta.arquivos.length > 0) {
        for (const uri of resposta.arquivos) {
          try {
            // Verificar se é uma URI de base64 (data:image/...)
            if (uri.startsWith('data:image/')) {
              // Converter base64 para blob
              const response = await fetch(uri);
              const blob = await response.blob();
              formData.append('Arquivos', blob, `image_${Date.now()}.jpg`);
              console.log("Adicionando arquivo base64 ao FormData:", uri.substring(0, 50) + '...');
            } else {
              // URI de arquivo normal
              const newImageUri = "file://" + uri.split("file:/").join("");
              formData.append('Arquivos', {
                uri: newImageUri,
                type: mime.getType(newImageUri) || 'application/octet-stream',
                name: newImageUri.split("/").pop(),
              } as any);
              console.log("Adicionando arquivo ao FormData:", uri);
            }
          } catch (error) {
            console.error("Erro ao processar arquivo:", error);
          }
        }
      }

      const response = await api.post('/quizReportResponses/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      console.log('Dados enviados com sucesso:', response.data);
    }
  } catch (error) {
    console.error('Erro ao enviar respostas do quiz:', error);
    throw error;
  }
};

export const fetchQuizReportResponses = async (orderServiceId: number) => {
  try {
    const response = await api.get(`/quizReportResponses/${orderServiceId}`);
    console.log('Respostas do quiz carregadas:', response.data);
    return response.data; // Certifique-se de que o backend retorna as respostas no formato correto
  } catch (error) {
    console.error('Erro ao buscar respostas do quiz:', error);
    throw error;
  }
};

export const fetchQuizResponsesProcedimento = async (orderServiceId: number) => {
  try {
      const response = await api.get(`/quizReportResponses`, {
          params: {
              orderServiceId: orderServiceId,
          }
      });

      console.log('Respostas do procedimento carregadas:', response.data);
      return response.data;
  } catch (error) {
      // Se for erro 404 (não encontrado), retornar array vazio em vez de falhar
      if (error instanceof Error && error.message.includes('404')) {
        console.log('⚠️ [fetchQuizResponsesProcedimento] Nenhuma resposta encontrada para esta ordem de serviço:', {
          orderServiceId,
          message: 'Nenhuma resposta de procedimento encontrada para a Ordem de Serviço'
        });
        return [];
      }
      
      console.error('Erro ao buscar respostas do procedimento:', error);
      throw error;
  }
};

export const fetchComissionamentoResponses = async (orderServiceId: number): Promise<any> => {
  try {
    const response = await api.get(`/orderServiceResponse/${orderServiceId}`);
    const data = response.data;
    console.log("Respostas de comissionamento carregadas:", data);

    return {
      2: data.instalacaoReportPadrao === true ? "OK" : data.instalacaoReportPadrao === false ? "N/OK" : "",
      3: data.checkListPreenchido === true ? "OK" : data.checkListPreenchido === false ? "N/OK" : "",
      4: data.documentoFoto === true ? "OK" : data.documentoFoto === false ? "N/OK" : "",
      5: data.ordemAssinada === true ? "OK" : data.ordemAssinada === false ? "N/OK" : "",
      7: data.testeFuncionamento === true ? "OK" : data.testeFuncionamento === false ? "N/OK" : "",
      8: data.testeRun === true ? "OK" : data.testeRun === false ? "N/OK" : "",
    };
  } catch (error) {
    // Se for erro 404 (não encontrado), retornar objeto vazio em vez de falhar
    if (error instanceof Error && error.message.includes('404')) {
      console.log('⚠️ [fetchComissionamentoResponses] Nenhuma resposta encontrada para esta ordem de serviço:', {
        orderServiceId,
        message: 'Nenhuma resposta de comissionamento encontrada para a Ordem de Serviço'
      });
      return {};
    }
    
    console.error("Erro ao buscar respostas do comissionamento:", error);
    throw new Error("Erro ao buscar respostas do Comissionamento");
  }
};
