import api from './api';
// import mime from "mime"; // Removido temporariamente para evitar erro de módulo

export const enviarRespostasComissionamento = async (ordemServicoId: number, dados: any): Promise<void> => {
  try {
    
    // Mapear as respostas para os campos booleanos da tabela OrdemServicoResponse
    // Vamos usar os IDs reais que estão sendo enviados
    const requestData = {
      OrdemServicoId: ordemServicoId, // Nome correto do campo (PascalCase)
      // Mapear baseado nos IDs reais que estão sendo enviados
      InstalacaoReportPadrao: dados[2] === 'OK',
      CheckListPreenchido: dados[3] === 'OK',
      DocumentoFoto: dados[4] === 'OK',
      OrdemAssinada: dados[5] === 'OK',
      TesteRun: dados[7] === 'OK',
      TesteFuncionamento: dados[8] === 'OK'
    };
    
    console.log('🔍 [enviarRespostasComissionamento] Dados que serão enviados:', {
      requestData,
      ordemServicoId,
      ordemServicoIdType: typeof ordemServicoId,
      dados: dados,
      dadosLength: dados?.length
    });
    
    const response = await api.post('/orderServiceResponse/create', requestData);
  } catch (error: any) {
    console.error('❌ [enviarRespostasComissionamento] Erro ao enviar respostas:', error.message);
    throw error;
  }
};

export const enviarRespostasQuiz = async (orderServiceId: number, respostas: any[]): Promise<void> => {
  try {
    for (const resposta of respostas) {
      const formData = new FormData();
      formData.append("OrderServiceId", orderServiceId.toString()); // FormData precisa de string
      formData.append("QuizReportId", resposta.quizReportId.toString()); // FormData precisa de string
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
            } else {
              // URI de arquivo normal
              const newImageUri = "file://" + uri.split("file:/").join("");
              formData.append('Arquivos', {
                uri: newImageUri,
                type: 'image/jpeg', // Tipo fixo para evitar erro de módulo
                name: newImageUri.split("/").pop(),
              } as any);
            }
          } catch (error: any) {
            console.error('❌ [enviarRespostasQuiz] Erro ao processar arquivo:', error);
          }
        }
      }

      const response = await api.post('/quizReportResponses/create', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
    }
  } catch (error: any) {
    console.error('Erro ao enviar respostas do quiz:', error.message);
    throw error;
  }
};

export const fetchQuizReportResponses = async (orderServiceId: number) => {
  try {
    const response = await api.get(`/quizReportResponses/${orderServiceId}`);
    return response.data; // Certifique-se de que o backend retorna as respostas no formato correto
  } catch (error: any) {
    console.error('Erro ao buscar respostas do quiz:', error.message);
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
        return [];
      }
      
      console.error('Erro ao buscar respostas do procedimento:', (error as any).message);
      throw error;
  }
};

export const fetchComissionamentoResponses = async (orderServiceId: number): Promise<any> => {
  try {
    
    // Tentar diferentes endpoints possíveis
    const endpoints = [
      //`/orderServiceResponse/searchOrderService?orderServiceId=${orderServiceId}`,
      //`/orderServiceResponse?orderServiceId=${orderServiceId}`,
      //`/orderServiceResponse/all?orderServiceId=${orderServiceId}`,
      //`/orderServiceResponse/search?orderServiceId=${orderServiceId}`
      `/orderServiceResponse/${orderServiceId}`
    ];
    
    let lastError: any = null;
    
    for (const endpoint of endpoints) {
      try {
        const response = await api.get(endpoint);
        const data = response.data;

        // Se a resposta tem items (array), pegar o primeiro item
        let responseData = data;
        if (data && data.items && Array.isArray(data.items)) {
          responseData = data.items[0];
        } else if (Array.isArray(data)) {
          responseData = data[0];
        } else if (data && typeof data === 'object') {
          // Se é um objeto direto, usar ele mesmo
          responseData = data;
        }
        
        
        // Verificar se o ID corresponde (considerando diferentes nomenclaturas)
        const hasMatchingId = responseData && (
          responseData.ordemServicoId === orderServiceId || 
          responseData.OrdemServicoId === orderServiceId ||
          responseData.orderServiceId === orderServiceId ||
          responseData.OrderServiceId === orderServiceId
        );
        
        
        if (hasMatchingId) {
          const result = {
            2: responseData.instalacaoReportPadrao === true ? "OK" : responseData.instalacaoReportPadrao === false ? "N/OK" : "",
            3: responseData.checkListPreenchido === true ? "OK" : responseData.checkListPreenchido === false ? "N/OK" : "",
            4: responseData.documentoFoto === true ? "OK" : responseData.documentoFoto === false ? "N/OK" : "",
            5: responseData.ordemAssinada === true ? "OK" : responseData.ordemAssinada === false ? "N/OK" : "",
            7: responseData.testeFuncionamento === true ? "OK" : responseData.testeFuncionamento === false ? "N/OK" : "",
            8: responseData.testeRun === true ? "OK" : responseData.testeRun === false ? "N/OK" : "",
          };
          
          return result;
        } else {
          
          // Se não há correspondência de ID, mas temos dados válidos, tentar processar mesmo assim
          if (responseData && typeof responseData === 'object') {
            const result = {
              2: responseData.instalacaoReportPadrao === true ? "OK" : responseData.instalacaoReportPadrao === false ? "N/OK" : "",
              3: responseData.checkListPreenchido === true ? "OK" : responseData.checkListPreenchido === false ? "N/OK" : "",
              4: responseData.documentoFoto === true ? "OK" : responseData.documentoFoto === false ? "N/OK" : "",
              5: responseData.ordemAssinada === true ? "OK" : responseData.ordemAssinada === false ? "N/OK" : "",
              7: responseData.testeFuncionamento === true ? "OK" : responseData.testeFuncionamento === false ? "N/OK" : "",
              8: responseData.testeRun === true ? "OK" : responseData.testeRun === false ? "N/OK" : "",
            };
            
            return result;
          }
        }
      } catch (endpointError: any) {
        lastError = endpointError;
        continue;
      }
    }
    
    // Se todos os endpoints falharam, lançar o último erro
    throw lastError || new Error('Todos os endpoints falharam');
    
  } catch (error) {
    // Se for erro 404 (não encontrado), retornar objeto vazio em vez de falhar
    if (error instanceof Error && (error.message.includes('404') || error.message.includes('Not Found'))) {
      return {};
    }
    
    console.error('❌ [fetchComissionamentoResponses] Erro ao buscar respostas de comissionamento:', (error as any).message);
    throw error;
  }
};
