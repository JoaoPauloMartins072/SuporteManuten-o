import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { FlatList } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { IAgendamento } from '../types/interfaces/IAgendamento';
import { fetchSchedule } from '../services/orderService';
import { formatDate } from '../utils/date-utils';
import { DatePicker } from '../components/conditional';
import { RootStackParamList } from '../types/interfaces/NavigationTypes';
import SimpleCacheService from '../services/simpleCacheService';
import { useOfflineDownload } from '../hooks/useOfflineDownload';
import { OfflineDownloadService } from '../services/offlineDownloadService';

const OsAgendados: React.FC = () => {
  const [ordens, setOrdensDeServico] = useState<IAgendamento[]>([]);
  const [filteredOrdens, setFilteredOrdens] = useState<IAgendamento[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isUsingOfflineData, setIsUsingOfflineData] = useState(false);
  const {
    downloadedOSList,
    downloadingOS,
    isOSDownloaded,
    isOSDownloading,
    downloadOS,
    removeDownloadedOS,
    refreshDownloadList
  } = useOfflineDownload();

  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const filterOrdensByDate = (date: Date | null) => {
    if (!date) {
      setFilteredOrdens(ordens); // Sem filtro, exibe todas as ordens
      return;
    }

    // Filtrar por data específica (mesmo dia)
    const filtered = ordens.filter((ordem) => {
      const ordemDate = new Date(ordem.dataAgendamento);
      return (
        ordemDate.getDate() === date.getDate() &&
        ordemDate.getMonth() === date.getMonth() &&
        ordemDate.getFullYear() === date.getFullYear()
      );
    });

    setFilteredOrdens(filtered);
  };

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);

        // Primeiro, carregar lista de OSs baixadas para verificar status
        await refreshDownloadList();

        // Tentar carregar da API
        try {
          const schedules = await fetchSchedule();
          
          if (Array.isArray(schedules)) {
            setOrdensDeServico(schedules);
            setFilteredOrdens(schedules);
            setIsUsingOfflineData(false);
            console.log('📡 [OsAgendados] Dados carregados da API:', schedules.length);
          } else {
            setOrdensDeServico([]);
            setFilteredOrdens([]);
            setIsUsingOfflineData(false);
          }
        } catch (apiError) {
          console.log('❌ [OsAgendados] Erro na API, tentando usar dados offline');
          
          // Se falhar na API, tentar usar dados offline se disponíveis
          const downloadedList = await OfflineDownloadService.getDownloadedOSList();
          
          if (downloadedList.length > 0) {
            console.log('📱 [OsAgendados] Usando dados offline:', downloadedList.length);
            
            // Converter dados baixados para formato de agendamento
            const offlineSchedules = downloadedList.map((downloadedOS: any) => ({
              id: downloadedOS.ordemServicoId,
              ordemServicoId: downloadedOS.ordemServicoId,
              ordemServicoNumero: downloadedOS.ordemServicoNumero,
              protocolo: downloadedOS.protocolo,
              nomeCliente: downloadedOS.nomeCliente,
              endereco: 'Endereço não disponível offline',
              dataAgendamento: new Date(downloadedOS.downloadedAt),
              status: 'Baixada Offline'
            }));

            setOrdensDeServico(offlineSchedules);
            setFilteredOrdens(offlineSchedules);
            setIsUsingOfflineData(true);
            setError(null);
          } else {
            setOrdensDeServico([]);
            setFilteredOrdens([]);
            setError('Nenhum dado disponível offline');
          }
        }
      } catch (err) {
        console.error('❌ [OsAgendados] Erro geral:', err);
        setError('Erro ao carregar ordens de serviço');
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  // Listener para recarregar dados quando a tela receber foco
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('🔄 [OsAgendados] Tela recebeu foco, recarregando dados...');
      reloadData();
    });

    return unsubscribe;
  }, [navigation, isUsingOfflineData]);

  const handleDateChange = (date: Date | null) => {
    setSelectedDate(date);
    filterOrdensByDate(date);
  };

  const clearFilter = () => {
    setSelectedDate(null);
    setFilteredOrdens(ordens);
  };

  // Função para recarregar dados quando voltar da tela de detalhes
  const reloadData = async () => {
    try {
      setLoading(true);
      
      // Recarregar lista de downloads
      await refreshDownloadList();
      
      // Se estivermos usando dados offline, manter o estado
      if (isUsingOfflineData) {
        const downloadedList = await OfflineDownloadService.getDownloadedOSList();
        
        if (downloadedList.length > 0) {
          const offlineSchedules = downloadedList.map((downloadedOS: any) => ({
            id: downloadedOS.ordemServicoId,
            ordemServicoId: downloadedOS.ordemServicoId,
            ordemServicoNumero: downloadedOS.ordemServicoNumero,
            protocolo: downloadedOS.protocolo,
            nomeCliente: downloadedOS.nomeCliente,
            endereco: 'Endereço não disponível offline',
            dataAgendamento: new Date(downloadedOS.downloadedAt),
            status: 'Baixada Offline'
          }));

          setOrdensDeServico(offlineSchedules);
          setFilteredOrdens(offlineSchedules);
        }
      } else {
        // Se estivermos online, tentar recarregar da API
        try {
          const schedules = await fetchSchedule();
          
          if (Array.isArray(schedules)) {
            setOrdensDeServico(schedules);
            setFilteredOrdens(schedules);
            setIsUsingOfflineData(false);
          }
        } catch (apiError) {
          // Manter dados offline se API falhar
          console.log('❌ [OsAgendados] Erro na API ao recarregar, mantendo dados offline');
        }
      }
    } catch (error) {
      console.error('❌ [OsAgendados] Erro ao recarregar dados:', error);
    } finally {
      setLoading(false);
    }
  };


  const renderItem = ({ item }: { item: IAgendamento }) => {
    const downloadInfo = downloadedOSList.find(os => os.ordemServicoId === item.ordemServicoId);
    const isDownloaded = downloadInfo?.status === 'downloaded';
    const isDownloading = downloadingOS.has(item.ordemServicoId);
    const isPartial = downloadInfo?.status === 'partial';
    const isError = downloadInfo?.status === 'error';

    const getDownloadButtonStyle = () => {
      if (isDownloading) return styles.downloadButtonDownloading;
      if (isDownloaded) return styles.downloadButtonDownloaded;
      if (isPartial) return styles.downloadButtonPartial;
      if (isError) return styles.downloadButtonError;
      return styles.downloadButton;
    };

    const getDownloadButtonText = () => {
      if (isDownloading) return '⏳ Baixando...';
      if (isDownloaded) return '✅ Baixada';
      if (isPartial) return '⚠️ Parcial';
      if (isError) return '❌ Erro';
      return '📥 Baixar';
    };

    const handleRemoveDownload = () => {
      removeDownloadedOS(item.ordemServicoId);
    };

    return (
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.cardContent}
          onPress={() => navigation.navigate('DetalheOrdem', { ordemId: item.ordemServicoId })}
        >
          <Text style={styles.cardTitle}>Data: {formatDate(item.dataAgendamento)}</Text>
          <Text style={styles.cardText}>OS: {item.ordemServicoNumero}</Text>
          <Text style={styles.cardText}>Protocolo: {item.protocolo}</Text>
          <Text style={styles.cardText}>Status: {item.status}</Text>
          <Text style={styles.cardText}>Nome do Cliente: {item.nomeCliente}</Text>
          <Text style={styles.cardText}>Endereço: {item.endereco}</Text>
          
          {/* Status de Download */}
          {downloadInfo && (
            <View style={styles.downloadStatusContainer}>
              <Text style={styles.downloadStatusText}>
                {isDownloaded && '📱 Disponível offline'}
                {isPartial && '⚠️ Download parcial'}
                {isError && '❌ Erro no download'}
                {downloadInfo.dataSize > 0 && ` • ${(downloadInfo.dataSize / 1024).toFixed(1)} KB`}
              </Text>
            </View>
          )}
        </TouchableOpacity>
        
        {/* Botões de Download e Remoção */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={getDownloadButtonStyle()}
            onPress={() => downloadOS(item)}
            disabled={isDownloading}
          >
            <Text style={styles.downloadButtonText}>{getDownloadButtonText()}</Text>
          </TouchableOpacity>
          
          {/* Botão de Remoção - só aparece se a OS foi baixada */}
          {(isDownloaded || isPartial || isError) && (
            <TouchableOpacity
              style={styles.removeButton}
              onPress={handleRemoveDownload}
              disabled={isDownloading}
            >
              <Text style={styles.removeButtonText}>🗑️</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  if (loading) return <Text>Carregando ordens de serviço...</Text>;
  if (error) return <Text>{error}</Text>;

  return (
    <View style={styles.container}>
      {/* Filtro por Data */}
      <View style={styles.filterContainer}>
        <Text style={styles.filterTitle}>Filtrar por Data:</Text>
        <DatePicker
          value={selectedDate}
          onChange={handleDateChange}
          placeholder="Selecione uma data"
          label="Data da OS"
          mode="date"
        />
        
        {selectedDate && (
          <TouchableOpacity style={styles.clearFilterButton} onPress={clearFilter}>
            <Text style={styles.clearFilterText}>Limpar Filtro</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Informações do Filtro */}
      {selectedDate && (
        <View style={styles.filterInfo}>
          <Text style={styles.filterInfoText}>
            📅 Mostrando OSs de: {selectedDate.toLocaleDateString('pt-BR')}
          </Text>
          <Text style={styles.filterInfoText}>
            📊 Total: {filteredOrdens.length} ordem(s)
          </Text>
        </View>
      )}

      {/* Indicador de Modo Offline */}
      {isUsingOfflineData && (
        <View style={styles.offlineIndicator}>
          <Text style={styles.offlineIndicatorTitle}>📱 Modo Offline</Text>
          <Text style={styles.offlineIndicatorText}>
            Exibindo apenas OSs baixadas para uso offline
          </Text>
        </View>
      )}

      {/* Estatísticas de Download */}
      {downloadedOSList.length > 0 && (
        <View style={styles.downloadStatsContainer}>
          <Text style={styles.downloadStatsTitle}>📱 Downloads Offline</Text>
          <Text style={styles.downloadStatsText}>
            {downloadedOSList.filter(os => os.status === 'downloaded').length} baixadas • {' '}
            {downloadedOSList.filter(os => os.status === 'partial').length} parciais • {' '}
            {downloadedOSList.filter(os => os.status === 'error').length} com erro
          </Text>
        </View>
      )}

      {/* Lista de OSs */}
      <FlatList
        data={filteredOrdens}
        renderItem={renderItem}
        keyExtractor={(item) => item.ordemServicoId.toString()}
        style={styles.list}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  filterContainer: {
    backgroundColor: '#fff',
    padding: 16,
    margin: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  clearFilterButton: {
    backgroundColor: '#ff6b6b',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 12,
  },
  clearFilterText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  filterInfo: {
    backgroundColor: '#e3f2fd',
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 6,
  },
  filterInfoText: {
    fontSize: 14,
    color: '#1976d2',
    textAlign: 'center',
    marginBottom: 4,
  },
  downloadStatsContainer: {
    backgroundColor: '#e8f5e8',
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#4caf50',
  },
  downloadStatsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 4,
  },
  downloadStatsText: {
    fontSize: 14,
    color: '#388e3c',
  },
  offlineIndicator: {
    backgroundColor: '#fff3cd',
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  offlineIndicatorTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#856404',
    marginBottom: 4,
  },
  offlineIndicatorText: {
    fontSize: 14,
    color: '#856404',
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#3f4a8e', // Restaurado para azul original
    padding: 20, // Restaurado padding original
    marginVertical: 8, // Restaurado margin original
    borderRadius: 10, // Restaurado borderRadius original
    borderColor: '#fff', // Restaurado borderColor original
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2, // Restaurado shadowOpacity original
    shadowRadius: 4,
    elevation: 4, // Restaurado elevation original
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
  },
  downloadButton: {
    backgroundColor: '#4caf50',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 10,
  },
  downloadButtonDownloaded: {
    backgroundColor: '#2196f3',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 10,
  },
  downloadButtonDownloading: {
    backgroundColor: '#ff9800',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 10,
  },
  downloadButtonPartial: {
    backgroundColor: '#ff5722',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 10,
  },
  downloadButtonError: {
    backgroundColor: '#f44336',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 10,
  },
  downloadButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
  },
  removeButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 6,
    marginLeft: 8,
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  downloadStatusContainer: {
    marginTop: 8,
    padding: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
  },
  downloadStatusText: {
    fontSize: 12,
    color: '#fff',
    fontStyle: 'italic',
  },
  cardTitle: {
    fontSize: 18, // Restaurado fontSize original
    fontWeight: 'bold',
    color: '#fff', // Restaurado para branco (era azul)
    marginBottom: 5, // Restaurado marginBottom original
  },
  cardText: {
    fontSize: 14,
    color: '#fff', // Restaurado para branco (era cinza)
    marginBottom: 5, // Restaurado marginBottom original
  },
});

export default OsAgendados;
