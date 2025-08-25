import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useFormularioOrdemOffline } from '../hooks/offline/useOfflineSystem';

// Componente de demonstração do sistema offline
export const OfflineSystemDemo: React.FC = () => {
  const [orderServiceId] = useState(12345); // ID fixo para teste
  
  // Hook do sistema offline
  const offlineSystem = useFormularioOrdemOffline(orderServiceId);
  
  // Estados locais para demonstração
  const [demoQuizId, setDemoQuizId] = useState(1);
  const [demoResponse, setDemoResponse] = useState('OK');
  const [demoObservacao, setDemoObservacao] = useState('Teste de observação');

  // ===== FUNÇÕES DE DEMONSTRAÇÃO =====

  // Simular resposta
  const simulateAnswer = async () => {
    try {
      const success = await offlineSystem.saveAnswer(
        demoQuizId,
        demoResponse,
        false,
        demoObservacao
      );
      
      if (success) {
        Alert.alert('✅ Sucesso', 'Resposta salva e adicionada ao outbox!');
        setDemoQuizId(prev => prev + 1);
      } else {
        Alert.alert('❌ Erro', 'Falha ao salvar resposta');
      }
    } catch (error) {
      Alert.alert('❌ Erro', `Erro ao salvar: ${error}`);
    }
  };

  // Simular múltiplas respostas
  const simulateMultipleAnswers = async () => {
    try {
      const responses = [
        { quizId: 1, response: 'OK', observacao: 'Primeira resposta' },
        { quizId: 2, response: 'N/OK', observacao: 'Segunda resposta' },
        { quizId: 3, response: 'OK', observacao: 'Terceira resposta' },
        { quizId: 4, response: 'N/OK', observacao: 'Quarta resposta' },
        { quizId: 5, response: 'OK', observacao: 'Quinta resposta' }
      ];

      for (const resp of responses) {
        await offlineSystem.saveAnswer(
          resp.quizId,
          resp.response,
          false,
          resp.observacao
        );
        await new Promise(resolve => setTimeout(resolve, 200)); // Delay entre respostas
      }

      Alert.alert('✅ Sucesso', '5 respostas simuladas criadas!');
    } catch (error) {
      Alert.alert('❌ Erro', `Erro ao criar respostas: ${error}`);
    }
  };

  // Sincronizar agora
  const syncNow = async () => {
    try {
      await offlineSystem.syncNow();
      Alert.alert('✅ Sucesso', 'Sincronização manual concluída!');
    } catch (error) {
      Alert.alert('❌ Erro', `Erro na sincronização: ${error}`);
    }
  };

  // Limpar dados
  const clearData = async () => {
    try {
      await offlineSystem.clearLocalData();
      Alert.alert('✅ Sucesso', 'Dados locais limpos!');
    } catch (error) {
      Alert.alert('❌ Erro', `Erro ao limpar dados: ${error}`);
    }
  };

  // Retry de erros
  const retryErrors = async () => {
    try {
      await offlineSystem.retryErrors();
      Alert.alert('✅ Sucesso', 'Retry de erros iniciado!');
    } catch (error) {
      Alert.alert('❌ Erro', `Erro no retry: ${error}`);
    }
  };

  // ===== RENDERIZAÇÃO =====

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🔄 Sistema Offline-First Demo</Text>
      
      {/* Status do Sistema */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Status do Sistema</Text>
        
        <View style={styles.statusGrid}>
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>Conectividade</Text>
            <Text style={[
              styles.statusValue,
              { color: offlineSystem.systemState.isOnline ? '#4CAF50' : '#F44336' }
            ]}>
              {offlineSystem.systemState.isOnline ? '🌐 Online' : '🔌 Offline'}
            </Text>
          </View>
          
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>Tipo de Conexão</Text>
            <Text style={styles.statusValue}>
              {offlineSystem.systemState.connectionType}
            </Text>
          </View>
          
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>Dados Locais</Text>
            <Text style={[
              styles.statusValue,
              { color: offlineSystem.systemState.hasLocalData ? '#4CAF50' : '#FF9800' }
            ]}>
              {offlineSystem.systemState.hasLocalData ? '✅ Sim' : '❌ Não'}
            </Text>
          </View>
          
          <View style={styles.statusItem}>
            <Text style={styles.statusLabel}>Sincronizando</Text>
            <Text style={[
              styles.statusValue,
              { color: offlineSystem.systemState.isSyncing ? '#FF9800' : '#4CAF50' }
            ]}>
              {offlineSystem.systemState.isSyncing ? '🔄 Sim' : '✅ Não'}
            </Text>
          </View>
        </View>
      </View>

      {/* Estatísticas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📈 Estatísticas</Text>
        
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Itens Pendentes</Text>
            <Text style={[styles.statValue, { color: '#FF9800' }]}>
              {offlineSystem.systemState.pendingItems}
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Itens com Erro</Text>
            <Text style={[styles.statValue, { color: '#F44336' }]}>
              {offlineSystem.systemState.errorItems}
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Última Sincronização</Text>
            <Text style={styles.statValue}>
              {offlineSystem.systemState.lastSyncTime > 0 
                ? new Date(offlineSystem.systemState.lastSyncTime).toLocaleTimeString()
                : 'Nunca'
              }
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Última Atualização</Text>
            <Text style={styles.statValue}>
              {offlineSystem.systemState.lastDataUpdate > 0
                ? new Date(offlineSystem.systemState.lastDataUpdate).toLocaleTimeString()
                : 'Nunca'
              }
            </Text>
          </View>
        </View>
      </View>

      {/* Simulação de Respostas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🧪 Simulação de Respostas</Text>
        
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Quiz ID:</Text>
          <Text style={styles.inputValue}>{demoQuizId}</Text>
        </View>
        
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Resposta:</Text>
          <Text style={styles.inputValue}>{demoResponse}</Text>
        </View>
        
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Observação:</Text>
          <Text style={styles.inputValue}>{demoObservacao}</Text>
        </View>
        
        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={[styles.button, styles.primaryButton]} 
            onPress={simulateAnswer}
          >
            <Text style={styles.buttonText}>📝 Simular Resposta</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.button, styles.secondaryButton]} 
            onPress={simulateMultipleAnswers}
          >
            <Text style={styles.buttonText}>🚀 5 Respostas</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Controles do Sistema */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎮 Controles do Sistema</Text>
        
        <View style={styles.buttonGrid}>
          <TouchableOpacity 
            style={[styles.button, styles.syncButton]} 
            onPress={syncNow}
            disabled={!offlineSystem.canSync}
          >
            <Text style={styles.buttonText}>
              🔄 Sincronizar Agora
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.button, styles.retryButton]} 
            onPress={retryErrors}
            disabled={offlineSystem.systemState.errorItems === 0}
          >
            <Text style={styles.buttonText}>
              🔄 Retry de Erros
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.button, styles.clearButton]} 
            onPress={clearData}
          >
            <Text style={styles.buttonText}>
              🗑️ Limpar Dados
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.button, styles.refreshButton]} 
            onPress={() => offlineSystem.loadData(true)}
          >
            <Text style={styles.buttonText}>
              🔄 Recarregar
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Informações de Debug */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🔍 Informações de Debug</Text>
        
        <View style={styles.debugInfo}>
          <Text style={styles.debugText}>
            <Text style={styles.debugLabel}>Sistema Pronto:</Text> {offlineSystem.systemState.isReady ? '✅ Sim' : '❌ Não'}
          </Text>
          
          <Text style={styles.debugText}>
            <Text style={styles.debugLabel}>Tem Erros:</Text> {offlineSystem.systemState.hasErrors ? '❌ Sim' : '✅ Não'}
          </Text>
          
          <Text style={styles.debugText}>
            <Text style={styles.debugLabel}>Pode Sincronizar:</Text> {offlineSystem.canSync ? '✅ Sim' : '❌ Não'}
          </Text>
          
          <Text style={styles.debugText}>
            <Text style={styles.debugLabel}>Tem Mudanças Pendentes:</Text> {offlineSystem.hasPendingChanges ? '✅ Sim' : '❌ Não'}
          </Text>
          
          <Text style={styles.debugText}>
            <Text style={styles.debugLabel}>Precisa de Sync:</Text> {offlineSystem.needsSync ? '✅ Sim' : '❌ Não'}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

// ===== ESTILOS =====

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16
  },
  
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333'
  },
  
  section: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333'
  },
  
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  
  statusItem: {
    width: '48%',
    marginBottom: 12
  },
  
  statusLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4
  },
  
  statusValue: {
    fontSize: 14,
    fontWeight: 'bold'
  },
  
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  
  statItem: {
    width: '48%',
    marginBottom: 12
  },
  
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4
  },
  
  statValue: {
    fontSize: 14,
    fontWeight: 'bold'
  },
  
  inputGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  
  inputLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1
  },
  
  inputValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    textAlign: 'right'
  },
  
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16
  },
  
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    minWidth: '48%'
  },
  
  primaryButton: {
    backgroundColor: '#2196F3'
  },
  
  secondaryButton: {
    backgroundColor: '#FF9800'
  },
  
  syncButton: {
    backgroundColor: '#4CAF50'
  },
  
  retryButton: {
    backgroundColor: '#FF9800'
  },
  
  clearButton: {
    backgroundColor: '#F44336'
  },
  
  refreshButton: {
    backgroundColor: '#9C27B0'
  },
  
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold'
  },
  
  debugInfo: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 6
  },
  
  debugText: {
    fontSize: 12,
    marginBottom: 4,
    color: '#666'
  },
  
  debugLabel: {
    fontWeight: 'bold',
    color: '#333'
  }
});

export default OfflineSystemDemo;
