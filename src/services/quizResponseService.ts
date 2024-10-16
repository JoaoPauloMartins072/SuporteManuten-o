// src/services/quizResponseService.ts
import api from './api';

// Interface para o corpo da requisição
interface QuizResponseData {
  orderServiceId: number;
  quizId: number;
  response: string;
  reprovacao: boolean;
  imagemUrl: string;
  observacao: string;
}

// Função para enviar os dados do formulário para o endpoint
export const submitQuizResponse = async (data: QuizResponseData): Promise<void> => {
  try {
    const response = await api.post('/quizResponse/create', data);

    if (response.status === 201 || response.status === 200) {
      console.log('Dados enviados com sucesso:', response.data);
    } else {
      console.error('Erro ao enviar dados:', response.status);
    }
  } catch (error) {
    console.error('Erro ao enviar dados:', error);
    throw new Error('Falha ao enviar os dados ao servidor');
  }
};
