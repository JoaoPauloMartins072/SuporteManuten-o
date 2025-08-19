import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { colors } from '../../assets/theme';
import { useOfflineMode } from '../hooks/useOfflineMode';
import { connectivityService } from '../services/connectivityService';
import LoggingControlPanel from './LoggingControlPanel';
import { shouldLogSubCategory } from '../config/loggingConfig';

// Cores locais para complementar o tema
const localColors = {
  error: '#dc3545',
  warning: '#ffc107',
  success: '#28a745',
  surface: '#f8f9fa',
  white: '#ffffff',
  border: '#dee2e6',
  shadow: '#000000',
  info: '#17a2b8',
  text: '#212529',
};

const OfflineStatusBar: React.FC = () => {
  const { isOnline, hasPendingItems, syncData, toggleDebugMode, debugMode, forceConnectivityCheck, simulateConnectivityChange } = useOfflineMode();
  const [showLoggingPanel, setShowLoggingPanel] = useState(false);

  // Sistema de logging detalhado
  const log = (message: string, data?: any, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    if (!shouldLogSubCategory('offline', 'hook')) return;
    
    const timestamp = new Date().toISOString();
    const prefix = `[OfflineStatusBar] [${timestamp}]`;
    
    switch (type) {
      case 'success':
        console.log(`✅ ${prefix} ${message}`, data || '');
        break;
      case 'warning':
        console.warn(`⚠️ ${prefix} ${message}`, data || '');
        break;
      case 'error':
        console.error(`❌ ${prefix} ${message}`, data || '');
        break;
      default:
        console.log(`ℹ️ ${prefix} ${message}`, data || '');
    }
  };

  const handleSync = async () => {
    try {
      log('🔄 Iniciando sincronização manual', { timestamp: new Date().toISOString() });
      
      const success = await syncData();
      if (success) {
        log('✅ Sincronização manual concluída com sucesso', { timestamp: new Date().toISOString() }, 'success');
        Alert.alert('Sucesso', 'Dados sincronizados com sucesso!');
      } else {
        log('❌ Sincronização manual falhou', { timestamp: new Date().toISOString() }, 'error');
        Alert.alert('Erro', 'Falha na sincronização. Tente novamente.');
      }
    } catch (error) {
      log('❌ Erro inesperado durante sincronização', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
      
      Alert.alert('Erro', 'Erro inesperado durante a sincronização.');
    }
  };

  const handleConnectivityCheck = async () => {
    try {
      log('🔍 Verificação manual de conectividade solicitada', { timestamp: new Date().toISOString() });
      
      const isOnline = await forceConnectivityCheck();
      
      log('✅ Verificação de conectividade concluída', { 
        isOnline,
        timestamp: new Date().toISOString()
      }, 'success');
      
      Alert.alert(
        'Status de Conectividade',
        `Status: ${isOnline ? '🌐 Online' : '📱 Offline'}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      log('❌ Erro na verificação de conectividade', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      }, 'error');
      
      Alert.alert('Erro', 'Erro ao verificar conectividade.');
    }
  };

  const handleSimulateConnectivity = () => {
    log('🧪 Simulação de conectividade solicitada', { timestamp: new Date().toISOString() });
    
    Alert.alert(
      'Simular Conectividade',
      'Escolha o status para simular:',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: '🌐 Online', 
          onPress: () => {
            log('🧪 Simulando status online', { timestamp: new Date().toISOString() });
            simulateConnectivityChange(true);
          }
        },
        { 
          text: '📱 Offline', 
          onPress: () => {
            log('🧪 Simulando status offline', { timestamp: new Date().toISOString() });
            simulateConnectivityChange(false);
          }
        }
      ]
    );
  };

  const getStatusText = () => {
    if (!isOnline) return 'Offline';
    if (hasPendingItems) return `${hasPendingItems} item(s) pendente(s)`;
    return 'Online';
  };

  const getStatusColor = () => {
    if (!isOnline) return localColors.error;
    if (hasPendingItems) return localColors.warning;
    return localColors.success;
  };

  const getStatusIcon = () => {
    if (!isOnline) return '📡';
    if (hasPendingItems) return '⏳';
    return '✅';
  };

  return (
    <>
      <View style={[styles.container, { borderLeftColor: getStatusColor() }]}>
        <View style={styles.statusSection}>
          <Text style={styles.statusIcon}>{getStatusIcon()}</Text>
          <Text style={[styles.statusText, { color: getStatusColor() }]}>
            {getStatusText()}
          </Text>
        </View>

        <View style={styles.actionsSection}>
          {hasPendingItems && (
            <TouchableOpacity style={styles.syncButton} onPress={handleSync}>
              <Text style={styles.syncButtonText}>Sincronizar</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity 
            style={styles.connectivityButton} 
            onPress={handleConnectivityCheck}
          >
            <Text style={styles.connectivityButtonText}>🔍</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.simulateButton} 
            onPress={handleSimulateConnectivity}
          >
            <Text style={styles.simulateButtonText}>🧪</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.debugButton, debugMode && styles.debugButtonActive]} 
            onPress={toggleDebugMode}
          >
            <Text style={[styles.debugButtonText, debugMode && styles.debugButtonTextActive]}>
              {debugMode ? '🔧' : '⚙️'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.logsButton} 
            onPress={() => setShowLoggingPanel(true)}
          >
            <Text style={styles.logsButtonText}>📊</Text>
          </TouchableOpacity>
        </View>
      </View>

      <LoggingControlPanel 
        visible={showLoggingPanel} 
        onClose={() => setShowLoggingPanel(false)} 
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: localColors.surface,
    borderLeftWidth: 4,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    elevation: 2,
    shadowColor: localColors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statusSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionsSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  syncButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  syncButtonText: {
    color: localColors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  connectivityButton: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: localColors.border,
    backgroundColor: localColors.info,
  },
  connectivityButtonText: {
    fontSize: 16,
    color: localColors.white,
  },
  simulateButton: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: localColors.border,
    backgroundColor: localColors.warning,
  },
  simulateButtonText: {
    fontSize: 16,
    color: localColors.text,
  },
  debugButton: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: localColors.border,
    backgroundColor: localColors.surface,
  },
  debugButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  debugButtonText: {
    fontSize: 16,
  },
  debugButtonTextActive: {
    color: localColors.white,
  },
  logsButton: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: localColors.border,
    backgroundColor: localColors.info,
  },
  logsButtonText: {
    fontSize: 16,
    color: localColors.white,
  },
});

export default OfflineStatusBar;
