import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useSessionManagerContext } from '../context/SessionManagerContext';
import { colors } from '../../assets/theme';

const HomeScreen = () => {
  const [sessionInfo, setSessionInfo] = useState<any>(null);
  const { 
    getSessionInfo, 
    extendSession, 
    configureSession, 
    updateActivity 
  } = useSessionManagerContext();

  useEffect(() => {
    loadSessionInfo();
  }, []);

  const loadSessionInfo = async () => {
    const info = await getSessionInfo();
    setSessionInfo(info);
  };

  const handleExtendSession = async () => {
    try {
      await extendSession();
      await loadSessionInfo();
      Alert.alert('Sucesso', 'Sessão estendida com sucesso!');
    } catch (error) {
      Alert.alert('Erro', 'Erro ao estender sessão');
    }
  };

  const handleConfigureSession = async () => {
    Alert.prompt(
      'Configurar Sessão',
      'Digite o tempo máximo de inatividade em minutos:',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'OK',
          onPress: async (value) => {
            if (value) {
              const maxIdleTime = parseInt(value);
              if (!isNaN(maxIdleTime) && maxIdleTime > 0) {
                try {
                  await configureSession({ maxIdleTime });
                  await loadSessionInfo();
                  Alert.alert('Sucesso', 'Configuração atualizada!');
                } catch (error) {
                  Alert.alert('Erro', 'Erro ao atualizar configuração');
                }
              } else {
                Alert.alert('Erro', 'Valor inválido');
              }
            }
          }
        }
      ],
      'plain-text',
      '30'
    );
  };

  const handleUpdateActivity = async () => {
    try {
      await updateActivity();
      await loadSessionInfo();
      Alert.alert('Sucesso', 'Atividade atualizada!');
    } catch (error) {
      Alert.alert('Erro', 'Erro ao atualizar atividade');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Gerenciador de Sessão</Text>
        
        {sessionInfo && (
          <View style={styles.infoContainer}>
            <Text style={styles.sectionTitle}>📊 Informações da Sessão</Text>
            
            <View style={styles.infoRow}>
              <Text style={styles.label}>Status:</Text>
              <Text style={[styles.value, { color: sessionInfo.isSessionValid ? '#28a745' : '#dc3545' }]}>
                {sessionInfo.isSessionValid ? '✅ Válida' : '❌ Inválida'}
              </Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.label}>Início:</Text>
              <Text style={styles.value}>
                {sessionInfo.sessionStart ? new Date(sessionInfo.sessionStart).toLocaleString() : 'N/A'}
              </Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.label}>Idade da sessão:</Text>
              <Text style={styles.value}>{sessionInfo.sessionAge}h</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.label}>Última atividade:</Text>
              <Text style={styles.value}>
                {sessionInfo.lastActivity ? new Date(sessionInfo.lastActivity).toLocaleString() : 'N/A'}
              </Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.label}>Tempo inativo:</Text>
              <Text style={styles.value}>{sessionInfo.idleTime}min</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.label}>Refreshes:</Text>
              <Text style={styles.value}>{sessionInfo.refreshCount}</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.label}>Timeout máximo:</Text>
              <Text style={styles.value}>{sessionInfo.config?.sessionTimeout}h</Text>
            </View>
            
            <View style={styles.infoRow}>
              <Text style={styles.label}>Inatividade máxima:</Text>
              <Text style={styles.value}>{sessionInfo.config?.maxIdleTime}min</Text>
            </View>
          </View>
        )}
        
        <View style={styles.actionsContainer}>
          <Text style={styles.sectionTitle}>🔧 Ações</Text>
          
          <TouchableOpacity style={styles.button} onPress={handleExtendSession}>
            <Text style={styles.buttonText}>🔄 Estender Sessão</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.button} onPress={handleUpdateActivity}>
            <Text style={styles.buttonText}>📱 Atualizar Atividade</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.button} onPress={handleConfigureSession}>
            <Text style={styles.buttonText}>⚙️ Configurar Sessão</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.button} onPress={loadSessionInfo}>
            <Text style={styles.buttonText}>🔄 Recarregar Info</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  infoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  label: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
  value: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  actionsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 15,
    borderRadius: 10,
  },
  button: {
    backgroundColor: colors.secondary,
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default HomeScreen;
