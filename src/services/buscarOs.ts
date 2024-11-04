// // src/services/userService.ts
// import { QuizApiResponse } from '../types/interfaces/FormularioInterfaces';
// import { OrdemDeServico } from '../types/interfaces/OrdemDeServicoInterfaces';
// import { OrdemDeServicoApiResponse } from '../types/interfaces/OsAgendadosInterfaces';
// import api from './api';

// export const fetchOrderDetails = async (ordemId: number): Promise<OrdemDeServico> => {
//   try {
//     const response = await api.get<OrdemDeServico>(`/orderService/${ordemId}`); // Usando o ID para buscar uma ordem específica
//     return response.data; // Retorna os dados da ordem
//   } catch (error) {
//     throw new Error('Erro ao buscar os detalhes da ordem');
//   }
// };

// export const fetchUsers = async (): Promise<OrdemDeServicoApiResponse> => {
//   try {
//     const response = await api.get<OrdemDeServicoApiResponse>(`/orderService/all`); // Fazendo uma chamada GET para '/orderService/all'
//     return response.data; // Retorna os dados da resposta
//   } catch (error) {
//     throw new Error('Erro ao buscar ordens de serviço');
//   }
// };

// export const fetchQuizData = async (): Promise<QuizApiResponse> => {
//   try {
//     const response = await api.get<QuizApiResponse>(`/quiz/all?pageNumber=1&pageSize=40`); // Ajuste o endpoint conforme necessário
//     return response.data; // Retorna os dados do quiz
//   } catch (error) {
//     throw new Error('Erro ao buscar dados do quiz');
//   }
// };

// export const enviarRespostasComissionamento = async (ordemServicoId: number, respostas: any[]): Promise<void> => {
//   try {
//     const dadosFormatados = {
//       ordemServicoId,
//       ordemAssinada: respostas.some((resp) => resp.id === 3 && resp.documentacao === 'OK'),
//       checkListPreenchido: respostas.some((resp) => resp.id === 4 && resp.documentacao === 'OK'),
//       documentoFoto: respostas.some((resp) => resp.id === 5 && resp.documentacao === 'OK'),
//       testeRun: respostas.some((resp) => resp.id === 7 && resp.sNet === 'OK'),
//       // continue para outras perguntas necessárias
//     };

//     console.log('Dados formatados para envio:', dadosFormatados);

//     const response = await api.post('/orderServiceResponse/create', dadosFormatados);
//     console.log('Respostas enviadas com sucesso:', response.data);
//   } catch (error) {
//     console.error('Erro ao enviar respostas:', error);
//     throw error;
//   }
// };

// export const enviarRespostasQuiz = async (orderServiceId: number, respostas: any[]): Promise<void> => {
//   try {
//     for (const resposta of respostas) {
//       const formData = new FormData();
//       formData.append("OrderServiceId", orderServiceId.toString());
//       formData.append("QuizReportId", resposta.QuizReportId.toString());
//       formData.append("Observacao", resposta.observacao || '');

//       // Itera sobre cada arquivo em Arquivos (sempre um array)
//       resposta.Arquivos.forEach((arquivo: File | Blob, index: number) => {
//         formData.append(`Arquivos`, arquivo, `image${index}.jpg`);
//       });

//       const response = await api.post('/quizReportResponses/create', formData, {
//         headers: {
//           'Content-Type': 'multipart/form-data'
//         }
//       });

//       console.log('Resposta para QuizReportId', resposta.QuizReportId, ':', response.data);
//     }
//   } catch (error) {
//     console.error('Erro ao enviar respostas:', error);
//     throw error;
//   }
// };