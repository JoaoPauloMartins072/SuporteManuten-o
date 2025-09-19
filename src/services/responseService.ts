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
  } catch (error: any) {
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

      // Respostas do procedimento carregadas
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
    console.log('🔍 [fetchComissionamentoResponses] Buscando respostas para orderServiceId:', orderServiceId);
    
    // Tentar diferentes endpoints possíveis
    const endpoints = [
      `/orderServiceResponse/searchOrderService?orderServiceId=${orderServiceId}`,
      `/orderServiceResponse?orderServiceId=${orderServiceId}`,
      `/orderServiceResponse/all?orderServiceId=${orderServiceId}`,
      `/orderServiceResponse/search?orderServiceId=${orderServiceId}`
    ];
    
    let lastError: any = null;
    
    for (const endpoint of endpoints) {
      try {
        console.log('🔍 [fetchComissionamentoResponses] Tentando endpoint:', endpoint);
        const response = await api.get(endpoint);
        const data = response.data;
        console.log("✅ [fetchComissionamentoResponses] Respostas carregadas:", data);

        // Se a resposta tem items (array), pegar o primeiro item
        let responseData = data;
        if (data && data.items && Array.isArray(data.items)) {
          responseData = data.items[0];
          console.log('📊 [fetchComissionamentoResponses] Processando item do array:', responseData);
        } else if (Array.isArray(data)) {
          responseData = data[0];
          console.log('📊 [fetchComissionamentoResponses] Processando primeiro item do array:', responseData);
        } else if (data && typeof data === 'object') {
          // Se é um objeto direto, usar ele mesmo
          responseData = data;
          console.log('📊 [fetchComissionamentoResponses] Usando objeto direto:', responseData);
        }
        
        console.log('📊 [fetchComissionamentoResponses] Dados finais para processamento:', responseData);
        
        // Verificar se o ID corresponde (considerando diferentes nomenclaturas)
        const hasMatchingId = responseData && (
          responseData.ordemServicoId === orderServiceId || 
          responseData.OrdemServicoId === orderServiceId ||
          responseData.orderServiceId === orderServiceId ||
          responseData.OrderServiceId === orderServiceId
        );
        

        console.log('📊 [fetchComissionamentoResponses] Verificação de ID:', { hasMatchingId, orderServiceId });
        
        if (hasMatchingId) {
          const result = {
            2: responseData.instalacaoReportPadrao === true ? "OK" : responseData.instalacaoReportPadrao === false ? "N/OK" : "",
            3: responseData.checkListPreenchido === true ? "OK" : responseData.checkListPreenchido === false ? "N/OK" : "",
            4: responseData.documentoFoto === true ? "OK" : responseData.documentoFoto === false ? "N/OK" : "",
            5: responseData.ordemAssinada === true ? "OK" : responseData.ordemAssinada === false ? "N/OK" : "",
            7: responseData.testeFuncionamento === true ? "OK" : responseData.testeFuncionamento === false ? "N/OK" : "",
            8: responseData.testeRun === true ? "OK" : responseData.testeRun === false ? "N/OK" : "",
          };
          
          console.log('✅ [fetchComissionamentoResponses] Resultado mapeado:', result);
          return result;
        } else {
          console.log('⚠️ [fetchComissionamentoResponses] Dados não correspondem ao orderServiceId:', {
            responseData,
            orderServiceId,
            ordemServicoId: responseData?.ordemServicoId,
            OrdemServicoId: responseData?.OrdemServicoId
          });
          
          // Se não há correspondência de ID, mas temos dados válidos, tentar processar mesmo assim
          if (responseData && typeof responseData === 'object') {
            console.log('🔄 [fetchComissionamentoResponses] Tentando processar dados sem verificação de ID...');
            const result = {
              2: responseData.instalacaoReportPadrao === true ? "OK" : responseData.instalacaoReportPadrao === false ? "N/OK" : "",
              3: responseData.checkListPreenchido === true ? "OK" : responseData.checkListPreenchido === false ? "N/OK" : "",
              4: responseData.documentoFoto === true ? "OK" : responseData.documentoFoto === false ? "N/OK" : "",
              5: responseData.ordemAssinada === true ? "OK" : responseData.ordemAssinada === false ? "N/OK" : "",
              7: responseData.testeFuncionamento === true ? "OK" : responseData.testeFuncionamento === false ? "N/OK" : "",
              8: responseData.testeRun === true ? "OK" : responseData.testeRun === false ? "N/OK" : "",
            };
            
            console.log('✅ [fetchComissionamentoResponses] Resultado processado sem verificação de ID:', result);
            return result;
          }
        }
      } catch (endpointError: any) {
        console.log('⚠️ [fetchComissionamentoResponses] Endpoint falhou:', endpoint, endpointError.message);
        lastError = endpointError;
        continue;
      }
    }
    
    // Se todos os endpoints falharam, lançar o último erro
    throw lastError || new Error('Todos os endpoints falharam');
    
  } catch (error) {
    // Se for erro 404 (não encontrado), retornar objeto vazio em vez de falhar
    if (error instanceof Error && (error.message.includes('404') || error.message.includes('Not Found'))) {
      console.log('⚠️ [fetchComissionamentoResponses] Nenhuma resposta encontrada para esta ordem de serviço:', {
        orderServiceId,
        message: 'Nenhuma resposta de comissionamento encontrada para a Ordem de Serviço'
      });
      return {};
    }
    
    console.error('❌ [fetchComissionamentoResponses] Erro ao buscar respostas de comissionamento:', error);
    throw error;
  }
};
