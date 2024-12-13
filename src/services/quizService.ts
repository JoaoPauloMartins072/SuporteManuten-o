
import { QuizApiResponse } from '../types/interfaces/FormularioInterfaces';
import { QuizImagesResponse } from '../types/interfaces/ProcedimentoInterfaces';
import * as FileSystem from 'expo-file-system';

import api from './api';

export const fetchQuizData = async (): Promise<QuizApiResponse> => {
  try {
    const response = await api.get<QuizApiResponse>(`/quiz/all?pageNumber=1&pageSize=40`);
    return response.data;
  } catch (error) {
    console.error('Erro ao buscar ordens de serviço:', error.response || error);

    throw new Error('Erro ao buscar dados do quiz');
  }
};

export const fetchQuizImages = async (): Promise<QuizImagesResponse> => {
  try {
    // Requisição GET para a rota especificada
    const response = await api.get<QuizImagesResponse>(`/quizReports/all?PageNumber=1&PageSize=40`
    );
    return response.data; // Retorna os dados da resposta da API
  } catch (error) {
    throw new Error('Erro ao buscar as imagens do quiz');
  }
};

export const fetchSavedResponses = async (orderServiceId: number): Promise<any> => {
  try {
    const response = await api.get(`/quizResponse/searchOrderService?orderServiceId=${orderServiceId}`);
    //console.log('Respostas salvas:', response.data); // Log da resposta da API
    return response.data; // Retorna os dados da resposta
  } catch (error) {
    console.error('Erro ao buscar respostas salvas:', error);
    throw new Error('Erro ao buscar respostas salvas');
  }
};

export const fetchQuizImageUrl = async (imageId: string): Promise<string> => {
  try {
    // Faz a requisição para obter o blob
    const response = await api.get(`/storage/image/${imageId}`, { responseType: 'blob' });
    if (response.status !== 200) {
      throw new Error(`Erro ao buscar imagem com ID: ${imageId}`);
    }

    const blob = response.data;

    // Converte o blob em Base64
    const reader = new FileReader();
    reader.readAsDataURL(blob);

    const base64Image: string = await new Promise((resolve, reject) => {
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = (err) => reject(err);
    });

    // Salva o arquivo localmente
    const fileUri = `${FileSystem.documentDirectory}${imageId}.jpg`;
    await FileSystem.writeAsStringAsync(fileUri, base64Image.split(',')[1], {
      encoding: FileSystem.EncodingType.Base64,
    });

    console.log(`Imagem salva localmente em: ${fileUri}`);
    return fileUri; // Retorna o caminho do arquivo salvo
  } catch (error) {
    console.error(`Erro ao buscar ou salvar a imagem com ID: ${imageId}`, error);
    throw new Error('Erro ao buscar a imagem');
  }
};
