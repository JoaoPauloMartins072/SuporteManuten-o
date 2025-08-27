import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { colors } from '../../assets/theme';
import { useOfflineMode } from '../hooks/useOfflineMode';
import { connectivityService } from '../services/connectivityService';
import LoggingControlPanel from './LoggingControlPanel';
import { logForm, logSuccess, logError, logWarning } from '../utils/logging/logger';

const OfflineStatusBar: React.FC = () => {
  const { isOnline, syncData, toggleDebugMode, debugMode, forceConnectivityCheck, simulateConnectivityChange } = useOfflineMode();
  const [showLoggingPanel, setShowLoggingPanel] = useState(false);

  const handleSync = async () => {
    try {
      logForm('sincronizacao_iniciada', 'offline_status_bar', { timestamp: new Date().toISOString() });
      
      const success = await syncData();
      if (success) {
        logSuccess('OfflineStatusBar', 'Sincronização manual concluída com sucesso', { timestamp: new Date().toISOString() });
        Alert.alert('Sucesso', 'Dados sincronizados com sucesso!');
      } else {
        logError('OfflineStatusBar', 'Sincronização manual falhou', { timestamp: new Date().toISOString() });
        Alert.alert('Erro', 'Falha na sincronização. Tente novamente.');
      }
    } catch (error) {
      logError('OfflineStatusBar', 'Erro inesperado durante sincronização', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      });
      
      Alert.alert('Erro', 'Erro inesperado durante a sincronização.');
    }
  };

  const handleConnectivityCheck = async () => {
    try {
      logForm('verificacao_conectividade', 'offline_status_bar', { timestamp: new Date().toISOString() });
      
      const isOnline = await forceConnectivityCheck();
      
      logSuccess('OfflineStatusBar', 'Verificação de conectividade concluída', { 
        isOnline,
        timestamp: new Date().toISOString()
      });
      
      Alert.alert(
        'Status de Conectividade',
        `Status: ${isOnline ? '🌐 Online' : '📱 Offline'}`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      logError('OfflineStatusBar', 'Erro na verificação de conectividade', { 
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString()
      });
      
      Alert.alert('Erro', 'Erro ao verificar conectividade.');
    }
  };

  const handleSimulateConnectivity = () => {
    logForm('simulacao_conectividade', 'offline_status_bar', { timestamp: new Date().toISOString() });
    
    Alert.alert(
      'Simular Conectividade',
      'Escolha o status para simular:',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: '🌐 Online', 
          onPress: () => {
            logForm('simulando_online', 'offline_status_bar', { timestamp: new Date().toISOString() });
            simulateConnectivityChange(true);
          }
        },
        { 
          text: '📱 Offline', 
          onPress: () => {
            logForm('simulando_offline', 'offline_status_bar', { timestamp: new Date().toISOString() });
            simulateConnectivityChange(false);
          }
        }
      ]
    );
  };

  const getStatusText = () => {
    if (!isOnline) return 'Offline';
    return 'Online';
  };

  const getStatusColor = () => {
    if (!isOnline) return colors.error;
    return colors.success;
  };

  const getStatusIcon = () => {
    if (!isOnline) return '📡';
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
          {isOnline && (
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
    backgroundColor: colors.surface,
    borderLeftWidth: 4,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    elevation: 2,
    shadowColor: colors.shadow,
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
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  connectivityButton: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.info,
  },
  connectivityButtonText: {
    fontSize: 16,
    color: colors.white,
  },
  simulateButton: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warning,
  },
  simulateButtonText: {
    fontSize: 16,
    color: colors.text,
  },
  debugButton: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  debugButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  debugButtonText: {
    fontSize: 16,
  },
  debugButtonTextActive: {
    color: colors.white,
  },
  logsButton: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.info,
  },
  logsButtonText: {
    fontSize: 16,
    color: colors.white,
  },
});

export default OfflineStatusBar;
