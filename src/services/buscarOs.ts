// src/services/userService.ts
import api from './api';

interface ApiResponse {
  items: QuizItem[]; // Altere para o tipo correto se necessário
  resultado: string;  // Mantém o campo resultado
}

interface QuizItem {
  id: number;               // ID do item do quiz
  pergunta: string;         // Pergunta do quiz
  obrigatorio: boolean;      // Se a pergunta é obrigatória
  imagemObrigatoria: boolean; // Se a imagem é obrigatória
  principal: boolean;        // Se é uma pergunta principal
  idPai: number;            // ID do pai, se aplicável
}


// Tipagem da resposta esperada (opcional, mas recomendado)
interface OrdemDeServico {
  id: number;               // ID único do cliente
  clienteId: number;         // ID relacionado ao cliente
  protocolo: string;         // Protocolo da solicitação
  dataSolicitacao: string;   // Data de solicitação no formato ISO (ISO 8601)
  status: string;            // Status da solicitação
  nomeCliente: string;       // Nome do cliente
  endereco: string;          // Endereço do cliente (Rua, número)
  complemento?: string;      // Complemento do endereço (opcional)
  CEP: string;               // Código Postal (CEP) no formato string
  bairro: string;            // Bairro do endereço
  cidade: string;            // Cidade do cliente
  uf: string;                // Unidade Federativa (Estado) do cliente
  capacidade: number;        // Capacidade em uma unidade específica (ex: toneladas)
  condensadores: number;     // Número de condensadores
  evaporadores: number;      // Número de evaporadores
  dataAtendimento: string;   // Data de atendimento no formato ISO (ISO 8601)
  dataLote: string;          // Data do lote no formato ISO (ISO 8601)
  tecnicoId: number;         // ID do técnico responsável
  instaladorId: number;      // ID do instalador responsável
}

interface QuizImageItem {
  id: number;
  url: string;          // URL da imagem
  descricao: string;     // Descrição da imagem
  obrigatorio: boolean;  // Se a imagem é obrigatória
}

// Tipagem para a resposta da API
interface QuizImagesResponse {
  items: QuizImageItem[];
  resultado: string;  // Campo genérico de resultado, se aplicável
}


// Função para buscar dados dos usuários
export const fetchQuizImages = async (): Promise<QuizImagesResponse> => {
  try {
    // Requisição GET para a rota especificada
    const response = await api.get<QuizImagesResponse>(
      `https://localhost:7210/api/quizReports/all?PageNumber=1&PageSize=40`
    );
    return response.data; // Retorna os dados da resposta da API
  } catch (error) {
    throw new Error('Erro ao buscar as imagens do quiz');
  }
};

export const fetchUsers = async (): Promise<ApiResponse[]> => {
  try {
    const response = await api.get<ApiResponse[]>(`/orderService/all`); // Fazendo uma chamada GET para '/users'
    return response.data; // Retorna os dados da resposta
  } catch (error) {
    throw new Error('Erro ao buscar usuários', error);
  }
};

export const fetchOrderDetails = async (ordemId: number): Promise<OrdemDeServico> => {
  try {
    const response = await api.get<OrdemDeServico>(`/orderService/${ordemId}`); // Usando o ID para buscar uma ordem específica
    return response.data; // Retorna os dados da ordem
  } catch (error) {
    throw new Error('Erro ao buscar os detalhes da ordem');
  }
};

export const fetchQuizData = async (): Promise<ApiResponse> => {
  try {
    const response = await api.get<ApiResponse>(`/quiz/all?pageNumber=1&pageSize=40`); // Ajuste o endpoint conforme necessário
    return response.data;
  } catch (error) {
    throw new Error('Erro ao buscar dados do quiz');
  }
};

export const submitFormData = async (ordemId: number): Promise<void> => {
  // await api.post<OrdemDeServico>(`/quiz/${ordemId}`); // Ajuste o endpoint conforme necessário
  console.log()
};

export const enviarRespostasComissionamento = async (ordemServicoId: number, respostas: any[]): Promise<void> => {
  try {
    const dadosFormatados = {
      ordemServicoId,
      ordemAssinada: respostas.some((resp) => resp.id === 3 && resp.documentacao === 'OK'),
      checkListPreenchido: respostas.some((resp) => resp.id === 4 && resp.documentacao === 'OK'),
      documentoFoto: respostas.some((resp) => resp.id === 5 && resp.documentacao === 'OK'),
      testeRun: respostas.some((resp) => resp.id === 7 && resp.sNet === 'OK'),
      // continue para outras perguntas necessárias
    };

    console.log('Dados formatados para envio:', dadosFormatados);
    
    const response = await api.post('/orderServiceResponse/create', dadosFormatados);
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
          formData.append("observacao", resposta.observacao || '');

          // Verifica se quizImage é um array antes de usar forEach
          if (Array.isArray(resposta.quizImage)) {
              resposta.quizImage.forEach((image: File, index: number) => {
                  formData.append(`quizImage[${index}]`, image);
              });
          } else if (resposta.quizImage) {
              // Se for apenas um único arquivo, adiciona diretamente
              formData.append("quizImage", resposta.quizImage);
          } else {
              // Adiciona quizImage vazio se não houver imagem
              formData.append("quizImage", "");
          }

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
