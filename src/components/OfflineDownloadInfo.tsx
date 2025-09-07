import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useOfflineDownload } from '../hooks/useOfflineDownload';
import { DownloadedOSInfo } from '../services/offlineDownloadService';

interface OfflineDownloadInfoProps {
  style?: any;
}

const OfflineDownloadInfo: React.FC<OfflineDownloadInfoProps> = ({ style }) => {
  const { downloadedOSList, getDownloadStats, clearAllDownloads } = useOfflineDownload();
  const [stats, setStats] = useState({
    totalDownloadedOS: 0,
    totalDataSize: 0,
    lastDownload: null as string | null
  });

  useEffect(() => {
    loadStats();
  }, [downloadedOSList]);

  const loadStats = async () => {
    const downloadStats = await getDownloadStats();
    setStats(downloadStats);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'downloaded': return '#4caf50';
      case 'partial': return '#ff9800';
      case 'error': return '#f44336';
      default: return '#666';
    }
  };

  const getStatusText = (status: string): string => {
    switch (status) {
      case 'downloaded': return '✅ Baixada';
      case 'partial': return '⚠️ Parcial';
      case 'error': return '❌ Erro';
      default: return '❓ Desconhecido';
    }
  };

  if (downloadedOSList.length === 0) {
    return (
      <View style={[styles.container, style]}>
        <Text style={styles.title}>📱 Downloads Offline</Text>
        <Text style={styles.emptyText}>Nenhuma OS baixada ainda</Text>
        <Text style={styles.emptySubtext}>
          Use o botão "📥 Baixar" nas OSs para torná-las disponíveis offline
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <Text style={styles.title}>📱 Downloads Offline</Text>
        <TouchableOpacity
          style={styles.clearButton}
          onPress={clearAllDownloads}
        >
          <Text style={styles.clearButtonText}>🗑️ Limpar</Text>
        </TouchableOpacity>
      </View>

      {/* Estatísticas Gerais */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{stats.totalDownloadedOS}</Text>
          <Text style={styles.statLabel}>OSs Baixadas</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{formatFileSize(stats.totalDataSize)}</Text>
          <Text style={styles.statLabel}>Dados Salvos</Text>
        </View>
        {stats.lastDownload && (
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{formatDate(stats.lastDownload)}</Text>
            <Text style={styles.statLabel}>Último Download</Text>
          </View>
        )}
      </View>

      {/* Lista de OSs Baixadas */}
      <View style={styles.listContainer}>
        <Text style={styles.listTitle}>OSs Baixadas:</Text>
        {downloadedOSList.map((os) => (
          <View key={os.ordemServicoId} style={styles.osItem}>
            <View style={styles.osInfo}>
              <Text style={styles.osNumber}>OS {os.ordemServicoNumero}</Text>
              <Text style={styles.osClient}>{os.nomeCliente}</Text>
              <Text style={styles.osProtocol}>Protocolo: {os.protocolo}</Text>
            </View>
            <View style={styles.osStatus}>
              <Text style={[styles.statusText, { color: getStatusColor(os.status) }]}>
                {getStatusText(os.status)}
              </Text>
              <Text style={styles.dataSize}>
                {formatFileSize(os.dataSize)}
              </Text>
              <Text style={styles.downloadDate}>
                {formatDate(os.downloadedAt)}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Resumo por Status */}
      <View style={styles.summaryContainer}>
        <Text style={styles.summaryTitle}>Resumo:</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>
            ✅ {downloadedOSList.filter(os => os.status === 'downloaded').length} baixadas
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>
            ⚠️ {downloadedOSList.filter(os => os.status === 'partial').length} parciais
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>
            ❌ {downloadedOSList.filter(os => os.status === 'error').length} com erro
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    margin: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  clearButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196f3',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  listContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  listTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  osItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  osInfo: {
    flex: 1,
  },
  osNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  osClient: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  osProtocol: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  osStatus: {
    alignItems: 'flex-end',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  dataSize: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  downloadDate: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },
  summaryContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  summaryRow: {
    marginBottom: 4,
  },
  summaryText: {
    fontSize: 14,
    color: '#666',
  },
});

export default OfflineDownloadInfo;
