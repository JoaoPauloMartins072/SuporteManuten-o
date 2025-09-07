import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useOfflineData } from '../hooks/useOfflineData';

interface OfflineTestComponentProps {
  orderServiceId: number;
}

const OfflineTestComponent: React.FC<OfflineTestComponentProps> = ({ orderServiceId }) => {
  const { isAvailable, isLoading, data, error } = useOfflineData(orderServiceId);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🧪 Teste de Dados Offline</Text>
      <Text style={styles.text}>OS ID: {orderServiceId}</Text>
      <Text style={styles.text}>Carregando: {isLoading ? 'Sim' : 'Não'}</Text>
      <Text style={styles.text}>Disponível: {isAvailable ? 'Sim' : 'Não'}</Text>
      <Text style={styles.text}>Erro: {error || 'Nenhum'}</Text>
      
      {data && (
        <View style={styles.dataContainer}>
          <Text style={styles.dataTitle}>Dados Encontrados:</Text>
          <Text style={styles.dataText}>• Detalhes da OS: {data.orderDetails ? 'Sim' : 'Não'}</Text>
          <Text style={styles.dataText}>• Dados do Quiz: {data.quizData ? 'Sim' : 'Não'}</Text>
          <Text style={styles.dataText}>• Perguntas de Procedimento: {data.procedimentoQuestions ? 'Sim' : 'Não'}</Text>
          <Text style={styles.dataText}>• Perguntas de Comissionamento: {data.comissionamentoQuestions ? 'Sim' : 'Não'}</Text>
          <Text style={styles.dataText}>• Respostas Salvas: {data.savedResponses ? 'Sim' : 'Não'}</Text>
          <Text style={styles.dataText}>• Respostas de Comissionamento: {data.comissionamentoResponses ? 'Sim' : 'Não'}</Text>
          <Text style={styles.dataText}>• Data de Download: {data.downloadedAt}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f0f0f0',
    padding: 16,
    margin: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  text: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  dataContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#e8f5e8',
    borderRadius: 6,
    borderLeftWidth: 4,
    borderLeftColor: '#4caf50',
  },
  dataTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 8,
  },
  dataText: {
    fontSize: 14,
    color: '#388e3c',
    marginBottom: 2,
  },
});

export default OfflineTestComponent;
