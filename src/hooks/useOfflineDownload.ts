import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { OfflineDownloadService, DownloadedOSInfo } from '../services/offlineDownloadService';
import { IAgendamento } from '../types/interfaces/IAgendamento';
import { logProcess, logError, logSuccess } from '../utils/logging/logger';

export interface UseOfflineDownloadReturn {
  downloadedOSList: DownloadedOSInfo[];
  downloadingOS: Set<number>;
  isOSDownloaded: (ordemServicoId: number) => boolean;
  isOSDownloading: (ordemServicoId: number) => boolean;
  downloadOS: (ordem: IAgendamento) => Promise<void>;
  removeDownloadedOS: (ordemServicoId: number) => Promise<void>;
  refreshDownloadList: () => Promise<void>;
  getDownloadStats: () => Promise<{
    totalDownloadedOS: number;
    totalDataSize: number;
    lastDownload: string | null;
  }>;
  clearAllDownloads: () => Promise<void>;
}

export const useOfflineDownload = (): UseOfflineDownloadReturn => {
  const [downloadedOSList, setDownloadedOSList] = useState<DownloadedOSInfo[]>([]);
  const [downloadingOS, setDownloadingOS] = useState<Set<number>>(new Set());

  // Carregar lista de OSs baixadas
  const refreshDownloadList = useCallback(async () => {
    try {
      const list = await OfflineDownloadService.getDownloadedOSList();
      setDownloadedOSList(list);
      // Log apenas se houver mudanças significativas
      if (list.length > 0) {
        logProcess('useOfflineDownload', 'Downloads atualizados', { count: list.length });
      }
    } catch (error) {
      logError('useOfflineDownload', 'Erro ao carregar lista de downloads', { error });
    }
  }, []);

  // Verificar se uma OS foi baixada
  const isOSDownloaded = useCallback((ordemServicoId: number): boolean => {
    return downloadedOSList.some(os => os.ordemServicoId === ordemServicoId && os.status === 'downloaded');
  }, [downloadedOSList]);

  // Verificar se uma OS está sendo baixada
  const isOSDownloading = useCallback((ordemServicoId: number): boolean => {
    return downloadingOS.has(ordemServicoId);
  }, [downloadingOS]);

  // Baixar uma OS
  const downloadOS = useCallback(async (ordem: IAgendamento): Promise<void> => {
    try {
      // Verificar se já está baixando
      if (downloadingOS.has(ordem.ordemServicoId)) {
        Alert.alert('Download em andamento', 'Esta OS já está sendo baixada. Aguarde a conclusão.');
        return;
      }

      // Verificar se já foi baixada
      const isDownloaded = isOSDownloaded(ordem.ordemServicoId);
      if (isDownloaded) {
        Alert.alert(
          'OS já baixada',
          `A OS ${ordem.ordemServicoNumero} já foi baixada e está disponível offline. Deseja baixar novamente?`,
          [
            { text: 'Cancelar', style: 'cancel' },
            { 
              text: 'Baixar novamente', 
              onPress: () => startDownload(ordem)
            }
          ]
        );
        return;
      }

      Alert.alert(
        'Download da OS',
        `Deseja baixar a OS ${ordem.ordemServicoNumero} para uso offline?\n\nIsso incluirá:\n• Detalhes da OS\n• Formulários e perguntas\n• Respostas salvas\n• Dados de comissionamento`,
        [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Baixar', 
            onPress: () => startDownload(ordem)
          }
        ]
      );
    } catch (error) {
      logError('useOfflineDownload', 'Erro na função de download', { ordemServicoId: ordem.ordemServicoId, error });
      Alert.alert('Erro', 'Erro ao iniciar download da OS.');
    }
  }, [downloadingOS, isOSDownloaded]);

  // Função interna para iniciar o download
  const startDownload = useCallback(async (ordem: IAgendamento) => {
    try {
      // Adicionar à lista de downloads em andamento
      setDownloadingOS(prev => new Set(prev).add(ordem.ordemServicoId));

      logProcess('useOfflineDownload', 'Iniciando download da OS', { 
        ordemServicoId: ordem.ordemServicoId,
        ordemServicoNumero: ordem.ordemServicoNumero 
      });
      
      // Executar download completo
      const downloadInfo = await OfflineDownloadService.downloadCompleteOS(ordem);
      
      // Atualizar lista de OSs baixadas
      await refreshDownloadList();

      // Mostrar resultado
      if (downloadInfo.status === 'downloaded') {
        Alert.alert(
          'Download Concluído',
          `OS ${ordem.ordemServicoNumero} foi baixada com sucesso!\n\nDados salvos:\n• ${(downloadInfo.dataSize / 1024).toFixed(1)} KB\n• Disponível offline`,
          [{ text: 'OK' }]
        );
        logSuccess('useOfflineDownload', 'Download concluído com sucesso', { 
          ordemServicoId: ordem.ordemServicoId,
          dataSize: downloadInfo.dataSize 
        });
      } else if (downloadInfo.status === 'partial') {
        Alert.alert(
          'Download Parcial',
          `OS ${ordem.ordemServicoNumero} foi baixada parcialmente.\n\nAlguns dados podem não estar disponíveis offline.`,
          [{ text: 'OK' }]
        );
        logProcess('useOfflineDownload', 'Download parcial concluído', { 
          ordemServicoId: ordem.ordemServicoId 
        });
      } else {
        Alert.alert(
          'Erro no Download',
          `Falha ao baixar a OS ${ordem.ordemServicoNumero}.\n\nVerifique sua conexão e tente novamente.`,
          [{ text: 'OK' }]
        );
        logError('useOfflineDownload', 'Erro no download da OS', { 
          ordemServicoId: ordem.ordemServicoId 
        });
      }

    } catch (error) {
      logError('useOfflineDownload', 'Erro ao baixar OS', { 
        ordemServicoId: ordem.ordemServicoId, 
        error 
      });
      Alert.alert('Erro', 'Falha ao baixar a OS. Tente novamente.');
    } finally {
      // Remover da lista de downloads em andamento
      setDownloadingOS(prev => {
        const newSet = new Set(prev);
        newSet.delete(ordem.ordemServicoId);
        return newSet;
      });
    }
  }, [refreshDownloadList]);

  // Remover uma OS baixada
  const removeDownloadedOS = useCallback(async (ordemServicoId: number): Promise<void> => {
    try {
      Alert.alert(
        'Remover Download',
        'Deseja remover esta OS do armazenamento offline?',
        [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Remover', 
            style: 'destructive',
            onPress: async () => {
              await OfflineDownloadService.removeDownloadedOS(ordemServicoId);
              await refreshDownloadList();
              Alert.alert('Sucesso', 'OS removida do armazenamento offline.');
            }
          }
        ]
      );
    } catch (error) {
      logError('useOfflineDownload', 'Erro ao remover OS baixada', { ordemServicoId, error });
      Alert.alert('Erro', 'Falha ao remover a OS do armazenamento offline.');
    }
  }, [refreshDownloadList]);

  // Obter estatísticas de download
  const getDownloadStats = useCallback(async () => {
    try {
      return await OfflineDownloadService.getStorageStats();
    } catch (error) {
      logError('useOfflineDownload', 'Erro ao obter estatísticas', { error });
      return {
        totalDownloadedOS: 0,
        totalDataSize: 0,
        lastDownload: null
      };
    }
  }, []);

  // Limpar todos os downloads
  const clearAllDownloads = useCallback(async (): Promise<void> => {
    try {
      Alert.alert(
        'Limpar Downloads',
        'Deseja remover TODAS as OSs do armazenamento offline?\n\nEsta ação não pode ser desfeita.',
        [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Limpar Tudo', 
            style: 'destructive',
            onPress: async () => {
              await OfflineDownloadService.clearAllOfflineData();
              await refreshDownloadList();
              Alert.alert('Sucesso', 'Todos os downloads foram removidos.');
            }
          }
        ]
      );
    } catch (error) {
      logError('useOfflineDownload', 'Erro ao limpar downloads', { error });
      Alert.alert('Erro', 'Falha ao limpar os downloads.');
    }
  }, [refreshDownloadList]);

  // Carregar lista inicial
  useEffect(() => {
    refreshDownloadList();
  }, [refreshDownloadList]);

  return {
    downloadedOSList,
    downloadingOS,
    isOSDownloaded,
    isOSDownloading,
    downloadOS,
    removeDownloadedOS,
    refreshDownloadList,
    getDownloadStats,
    clearAllDownloads,
  };
};
