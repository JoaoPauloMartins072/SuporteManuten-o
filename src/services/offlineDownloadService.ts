import AsyncStorage from '@react-native-async-storage/async-storage';
import { IAgendamento } from '../types/interfaces/IAgendamento';
import { OrdemDeServico } from '../types/interfaces/OsAgendadosInterfaces';
import { fetchOrderDetails } from './orderService';
import { fetchQuizData, fetchProcedimentoQuestions, fetchComissionamentoQuestions, fetchSavedResponses } from './quizService';
import { fetchComissionamentoResponses } from './responseService';
import { fetchProcedureImages } from './procedureImageService';
import { logProcess, logError, logSuccess, logWarning } from '../utils/logging/logger';

// Chaves para armazenamento offline
const OFFLINE_KEYS = {
  DOWNLOADED_OS: 'downloaded_os_list',
  OS_COMPLETE_DATA: 'os_complete_data_',
  OS_QUIZ_DATA: 'os_quiz_data_',
  OS_RESPONSES: 'os_responses_',
  OS_COMISSIONAMENTO: 'os_comissionamento_',
  DOWNLOAD_STATUS: 'download_status_',
};

export interface DownloadedOSInfo {
  ordemServicoId: number;
  ordemServicoNumero: number;
  protocolo: string;
  nomeCliente: string;
  downloadedAt: string;
  dataSize: number;
  status: 'downloaded' | 'partial' | 'error';
}

export interface CompleteOSData {
  orderDetails: OrdemDeServico;
  quizData: any;
  procedimentoQuestions: any;
  comissionamentoQuestions: any;
  savedResponses: any;
  comissionamentoResponses: any;
  procedureImages: any;
  downloadedAt: string;
  version: string;
}

export class OfflineDownloadService {
  
  /**
   * Baixa todos os dados necessários para uma OS específica
   */
  static async downloadCompleteOS(ordem: IAgendamento): Promise<DownloadedOSInfo> {
    const startTime = Date.now();
    logProcess('OfflineDownloadService', 'Iniciando download completo da OS', {
      ordemServicoId: ordem.ordemServicoId,
      ordemServicoNumero: ordem.ordemServicoNumero
    });

    try {
      const downloadedData: Partial<CompleteOSData> = {
        downloadedAt: new Date().toISOString(),
        version: '1.0'
      };

      let totalDataSize = 0;
      let hasErrors = false;

      // 1. Baixar detalhes da OS
      try {
        logProcess('OfflineDownloadService', 'Baixando detalhes da OS', { ordemServicoId: ordem.ordemServicoId });
        downloadedData.orderDetails = await fetchOrderDetails(ordem.ordemServicoId);
        totalDataSize += JSON.stringify(downloadedData.orderDetails).length;
        logSuccess('OfflineDownloadService', 'Detalhes da OS baixados', { ordemServicoId: ordem.ordemServicoId });
      } catch (error) {
        logError('OfflineDownloadService', 'Erro ao baixar detalhes da OS', { ordemServicoId: ordem.ordemServicoId, error });
        hasErrors = true;
      }

      // 2. Baixar dados do quiz (perguntas)
      try {
        logProcess('OfflineDownloadService', 'Baixando dados do quiz', { ordemServicoId: ordem.ordemServicoId });
        downloadedData.quizData = await fetchQuizData();
        totalDataSize += JSON.stringify(downloadedData.quizData).length;
        logSuccess('OfflineDownloadService', 'Dados do quiz baixados', { ordemServicoId: ordem.ordemServicoId });
      } catch (error) {
        logError('OfflineDownloadService', 'Erro ao baixar dados do quiz', { ordemServicoId: ordem.ordemServicoId, error });
        hasErrors = true;
      }

      // 3. Baixar perguntas de procedimento
      try {
        logProcess('OfflineDownloadService', 'Baixando perguntas de procedimento', { ordemServicoId: ordem.ordemServicoId });
        downloadedData.procedimentoQuestions = await fetchProcedimentoQuestions();
        totalDataSize += JSON.stringify(downloadedData.procedimentoQuestions).length;
        logSuccess('OfflineDownloadService', 'Perguntas de procedimento baixadas', { ordemServicoId: ordem.ordemServicoId });
      } catch (error) {
        logError('OfflineDownloadService', 'Erro ao baixar perguntas de procedimento', { ordemServicoId: ordem.ordemServicoId, error });
        hasErrors = true;
      }

      // 4. Baixar perguntas de comissionamento
      try {
        logProcess('OfflineDownloadService', 'Baixando perguntas de comissionamento', { ordemServicoId: ordem.ordemServicoId });
        downloadedData.comissionamentoQuestions = await fetchComissionamentoQuestions();
        totalDataSize += JSON.stringify(downloadedData.comissionamentoQuestions).length;
        logSuccess('OfflineDownloadService', 'Perguntas de comissionamento baixadas', { ordemServicoId: ordem.ordemServicoId });
      } catch (error) {
        logError('OfflineDownloadService', 'Erro ao baixar perguntas de comissionamento', { ordemServicoId: ordem.ordemServicoId, error });
        hasErrors = true;
      }

      // 5. Baixar respostas salvas (se existirem)
      try {
        logProcess('OfflineDownloadService', 'Baixando respostas salvas', { ordemServicoId: ordem.ordemServicoId });
        downloadedData.savedResponses = await fetchSavedResponses(ordem.ordemServicoId);
        totalDataSize += JSON.stringify(downloadedData.savedResponses).length;
        logSuccess('OfflineDownloadService', 'Respostas salvas baixadas', { ordemServicoId: ordem.ordemServicoId });
      } catch (error) {
        logWarning('OfflineDownloadService', 'Nenhuma resposta salva encontrada (normal para OS nova)', { ordemServicoId: ordem.ordemServicoId });
        downloadedData.savedResponses = [];
      }

      // 6. Baixar respostas de comissionamento (se existirem)
      try {
        logProcess('OfflineDownloadService', 'Baixando respostas de comissionamento', { ordemServicoId: ordem.ordemServicoId });
        downloadedData.comissionamentoResponses = await fetchComissionamentoResponses(ordem.ordemServicoId);
        totalDataSize += JSON.stringify(downloadedData.comissionamentoResponses).length;
        logSuccess('OfflineDownloadService', 'Respostas de comissionamento baixadas', { ordemServicoId: ordem.ordemServicoId });
      } catch (error) {
        logWarning('OfflineDownloadService', 'Nenhuma resposta de comissionamento encontrada (normal para OS nova)', { ordemServicoId: ordem.ordemServicoId });
        downloadedData.comissionamentoResponses = {};
      }

      // 7. Baixar imagens de procedimentos (se existirem)
      try {
        logProcess('OfflineDownloadService', 'Baixando imagens de procedimentos', { ordemServicoId: ordem.ordemServicoId });
        downloadedData.procedureImages = await fetchProcedureImages(ordem.ordemServicoId);
        totalDataSize += JSON.stringify(downloadedData.procedureImages).length;
        logSuccess('OfflineDownloadService', 'Imagens de procedimentos baixadas', { 
          ordemServicoId: ordem.ordemServicoId,
          imagesCount: downloadedData.procedureImages.length
        });
      } catch (error) {
        logWarning('OfflineDownloadService', 'Nenhuma imagem de procedimento encontrada (normal para OS nova)', { ordemServicoId: ordem.ordemServicoId });
        downloadedData.procedureImages = [];
      }

      // Salvar dados completos
      const completeData = downloadedData as CompleteOSData;
      await this.saveCompleteOSData(ordem.ordemServicoId, completeData);

      // Criar informação de download
      const downloadInfo: DownloadedOSInfo = {
        ordemServicoId: ordem.ordemServicoId,
        ordemServicoNumero: ordem.ordemServicoNumero,
        protocolo: ordem.protocolo,
        nomeCliente: ordem.nomeCliente,
        downloadedAt: new Date().toISOString(),
        dataSize: totalDataSize,
        status: hasErrors ? 'partial' : 'downloaded'
      };

      // Salvar na lista de OSs baixadas
      await this.addToDownloadedList(downloadInfo);

      const downloadTime = Date.now() - startTime;
      logSuccess('OfflineDownloadService', 'Download da OS concluído', {
        ordemServicoId: ordem.ordemServicoId,
        dataSize: totalDataSize,
        downloadTime: `${downloadTime}ms`,
        status: downloadInfo.status
      });

      return downloadInfo;

    } catch (error) {
      logError('OfflineDownloadService', 'Erro crítico durante download da OS', {
        ordemServicoId: ordem.ordemServicoId,
        error
      });

      // Criar informação de erro
      const errorInfo: DownloadedOSInfo = {
        ordemServicoId: ordem.ordemServicoId,
        ordemServicoNumero: ordem.ordemServicoNumero,
        protocolo: ordem.protocolo,
        nomeCliente: ordem.nomeCliente,
        downloadedAt: new Date().toISOString(),
        dataSize: 0,
        status: 'error'
      };

      return errorInfo;
    }
  }

  /**
   * Salva os dados completos da OS
   */
  private static async saveCompleteOSData(ordemServicoId: number, data: CompleteOSData): Promise<void> {
    try {
      const key = `${OFFLINE_KEYS.OS_COMPLETE_DATA}${ordemServicoId}`;
      await AsyncStorage.setItem(key, JSON.stringify(data));
      logProcess('OfflineDownloadService', 'Dados completos da OS salvos', { ordemServicoId });
    } catch (error) {
      logError('OfflineDownloadService', 'Erro ao salvar dados completos da OS', { ordemServicoId, error });
      throw error;
    }
  }

  /**
   * Adiciona OS à lista de baixadas
   */
  private static async addToDownloadedList(downloadInfo: DownloadedOSInfo): Promise<void> {
    try {
      const downloadedList = await this.getDownloadedOSList();
      const existingIndex = downloadedList.findIndex(os => os.ordemServicoId === downloadInfo.ordemServicoId);
      
      if (existingIndex >= 0) {
        downloadedList[existingIndex] = downloadInfo;
      } else {
        downloadedList.push(downloadInfo);
      }

      await AsyncStorage.setItem(OFFLINE_KEYS.DOWNLOADED_OS, JSON.stringify(downloadedList));
      logProcess('OfflineDownloadService', 'OS adicionada à lista de baixadas', { 
        ordemServicoId: downloadInfo.ordemServicoId 
      });
    } catch (error) {
      logError('OfflineDownloadService', 'Erro ao adicionar OS à lista de baixadas', { error });
      throw error;
    }
  }

  /**
   * Obtém lista de OSs baixadas
   */
  static async getDownloadedOSList(): Promise<DownloadedOSInfo[]> {
    try {
      const data = await AsyncStorage.getItem(OFFLINE_KEYS.DOWNLOADED_OS);
      if (data) {
        return JSON.parse(data) as DownloadedOSInfo[];
      }
      return [];
    } catch (error) {
      logError('OfflineDownloadService', 'Erro ao obter lista de OSs baixadas', { error });
      return [];
    }
  }

  /**
   * Verifica se uma OS foi baixada
   */
  static async isOSDownloaded(ordemServicoId: number): Promise<boolean> {
    try {
      const downloadedList = await this.getDownloadedOSList();
      return downloadedList.some(os => os.ordemServicoId === ordemServicoId && os.status === 'downloaded');
    } catch (error) {
      logError('OfflineDownloadService', 'Erro ao verificar se OS foi baixada', { ordemServicoId, error });
      return false;
    }
  }

  /**
   * Obtém informações de download de uma OS específica
   */
  static async getDownloadInfo(ordemServicoId: number): Promise<DownloadedOSInfo | null> {
    try {
      const downloadedList = await this.getDownloadedOSList();
      return downloadedList.find(os => os.ordemServicoId === ordemServicoId) || null;
    } catch (error) {
      logError('OfflineDownloadService', 'Erro ao obter informações de download', { ordemServicoId, error });
      return null;
    }
  }

  /**
   * Carrega dados completos de uma OS baixada
   */
  static async loadCompleteOSData(ordemServicoId: number): Promise<CompleteOSData | null> {
    try {
      const key = `${OFFLINE_KEYS.OS_COMPLETE_DATA}${ordemServicoId}`;
      const data = await AsyncStorage.getItem(key);
      if (data) {
        return JSON.parse(data) as CompleteOSData;
      }
      return null;
    } catch (error) {
      logError('OfflineDownloadService', 'Erro ao carregar dados completos da OS', { ordemServicoId, error });
      return null;
    }
  }

  /**
   * Remove uma OS da lista de baixadas
   */
  static async removeDownloadedOS(ordemServicoId: number): Promise<void> {
    try {
      const downloadedList = await this.getDownloadedOSList();
      const filteredList = downloadedList.filter(os => os.ordemServicoId !== ordemServicoId);
      
      await AsyncStorage.setItem(OFFLINE_KEYS.DOWNLOADED_OS, JSON.stringify(filteredList));
      
      // Remove também os dados completos
      const dataKey = `${OFFLINE_KEYS.OS_COMPLETE_DATA}${ordemServicoId}`;
      await AsyncStorage.removeItem(dataKey);
      
      logProcess('OfflineDownloadService', 'OS removida da lista de baixadas', { ordemServicoId });
    } catch (error) {
      logError('OfflineDownloadService', 'Erro ao remover OS da lista de baixadas', { ordemServicoId, error });
      throw error;
    }
  }

  /**
   * Obtém estatísticas do armazenamento offline
   */
  static async getStorageStats(): Promise<{
    totalDownloadedOS: number;
    totalDataSize: number;
    lastDownload: string | null;
  }> {
    try {
      const downloadedList = await this.getDownloadedOSList();
      const totalDataSize = downloadedList.reduce((sum, os) => sum + os.dataSize, 0);
      const lastDownload = downloadedList.length > 0 
        ? downloadedList.sort((a, b) => new Date(b.downloadedAt).getTime() - new Date(a.downloadedAt).getTime())[0].downloadedAt
        : null;

      return {
        totalDownloadedOS: downloadedList.length,
        totalDataSize,
        lastDownload
      };
    } catch (error) {
      logError('OfflineDownloadService', 'Erro ao obter estatísticas de armazenamento', { error });
      return {
        totalDownloadedOS: 0,
        totalDataSize: 0,
        lastDownload: null
      };
    }
  }

  /**
   * Limpa todos os dados offline
   */
  static async clearAllOfflineData(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const offlineKeys = keys.filter(key => 
        key.startsWith(OFFLINE_KEYS.OS_COMPLETE_DATA) ||
        key.startsWith(OFFLINE_KEYS.OS_QUIZ_DATA) ||
        key.startsWith(OFFLINE_KEYS.OS_RESPONSES) ||
        key.startsWith(OFFLINE_KEYS.OS_COMISSIONAMENTO) ||
        key.startsWith(OFFLINE_KEYS.DOWNLOAD_STATUS) ||
        key === OFFLINE_KEYS.DOWNLOADED_OS
      );
      
      await AsyncStorage.multiRemove(offlineKeys);
      logProcess('OfflineDownloadService', 'Todos os dados offline foram limpos');
    } catch (error) {
      logError('OfflineDownloadService', 'Erro ao limpar dados offline', { error });
      throw error;
    }
  }
}
