import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Switch,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal
} from 'react-native';
import { colors } from '../../assets/theme';
import { 
  loggingManager, 
  LoggingConfig, 
  shouldLog, 
  shouldLogSubCategory,
  formatObjectForLog 
} from '../config/loggingConfig';

// Cores locais para complementar o tema
const localColors = {
  background: '#ffffff',
  surface: '#f8f9fa',
  white: '#ffffff',
  border: '#dee2e6',
  error: '#dc3545',
  info: '#17a2b8',
  text: '#212529',
  gray: '#6c757d',
};

interface LoggingControlPanelProps {
  visible: boolean;
  onClose: () => void;
}

const LoggingControlPanel: React.FC<LoggingControlPanelProps> = ({ visible, onClose }) => {
  const [config, setConfig] = useState<LoggingConfig>(loggingManager.getConfig());
  const [activeTab, setActiveTab] = useState<'general' | 'offline' | 'auth' | 'api' | 'other'>('general');

  useEffect(() => {
    if (visible) {
      setConfig(loggingManager.getConfig());
    }
  }, [visible]);

  const updateConfig = (newConfig: Partial<LoggingConfig>) => {
    loggingManager.updateConfig(newConfig);
    setConfig(loggingManager.getConfig());
  };

  const toggleCategory = (category: keyof LoggingConfig, enabled: boolean) => {
    updateConfig({ [category]: enabled });
  };

  const toggleSubCategory = (category: keyof LoggingConfig, subCategory: string, enabled: boolean) => {
    const currentCategoryConfig = config[category] as any;
    if (currentCategoryConfig && typeof currentCategoryConfig === 'object') {
      const newCategoryConfig = { ...currentCategoryConfig, [subCategory]: enabled };
      updateConfig({ [category]: newCategoryConfig });
    }
  };

  const resetToDefault = () => {
    Alert.alert(
      'Resetar Configuração',
      'Deseja resetar para a configuração padrão?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Resetar',
          style: 'destructive',
          onPress: () => {
            loggingManager.resetToDefault();
            setConfig(loggingManager.getConfig());
          }
        }
      ]
    );
  };

  const setEnvironment = (env: 'dev' | 'prod' | 'test') => {
    loggingManager.setEnvironment(env);
    setConfig(loggingManager.getConfig());
  };

  const renderGeneralTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Configurações Gerais</Text>
      
      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Logs Gerais</Text>
        <Switch
          value={config.general}
          onValueChange={(value) => toggleCategory('general', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Timestamps</Text>
        <Switch
          value={config.showTimestamp}
          onValueChange={(value) => updateConfig({ showTimestamp: value })}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Emojis</Text>
        <Switch
          value={config.showEmojis}
          onValueChange={(value) => updateConfig({ showEmojis: value })}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Nível de Detalhe</Text>
        <View style={styles.pickerContainer}>
          {(['minimal', 'normal', 'detailed'] as const).map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.levelButton,
                config.objectDetailLevel === level && styles.levelButtonActive
              ]}
              onPress={() => updateConfig({ objectDetailLevel: level })}
            >
              <Text style={[
                styles.levelButtonText,
                config.objectDetailLevel === level && styles.levelButtonTextActive
              ]}>
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Ambiente</Text>
      <View style={styles.environmentButtons}>
        {(['dev', 'prod', 'test'] as const).map((env) => (
          <TouchableOpacity
            key={env}
            style={[
              styles.envButton,
              config.general === (env === 'dev' ? true : env === 'prod' ? false : false) && styles.envButtonActive
            ]}
            onPress={() => setEnvironment(env)}
          >
            <Text style={[
              styles.envButtonText,
              config.general === (env === 'dev' ? true : env === 'prod' ? false : false) && styles.envButtonTextActive
            ]}>
              {env.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderOfflineTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Sistema Offline</Text>
      
      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Database</Text>
        <Switch
          value={config.offline.database}
          onValueChange={(value) => toggleSubCategory('offline', 'database', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Imagens</Text>
        <Switch
          value={config.offline.images}
          onValueChange={(value) => toggleSubCategory('offline', 'images', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Sincronização</Text>
        <Switch
          value={config.offline.sync}
          onValueChange={(value) => toggleSubCategory('offline', 'sync', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Hook</Text>
        <Switch
          value={config.offline.hook}
          onValueChange={(value) => toggleSubCategory('offline', 'hook', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>
    </View>
  );

  const renderAuthTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Autenticação</Text>
      
      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Tokens</Text>
        <Switch
          value={config.auth.token}
          onValueChange={(value) => toggleSubCategory('auth', 'token', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Login</Text>
        <Switch
          value={config.auth.login}
          onValueChange={(value) => toggleSubCategory('auth', 'login', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Permissões</Text>
        <Switch
          value={config.auth.permissions}
          onValueChange={(value) => toggleSubCategory('auth', 'permissions', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>
    </View>
  );

  const renderApiTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>API</Text>
      
      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Requisições</Text>
        <Switch
          value={config.api.requests}
          onValueChange={(value) => toggleSubCategory('api', 'requests', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Respostas</Text>
        <Switch
          value={config.api.responses}
          onValueChange={(value) => toggleSubCategory('api', 'responses', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Erros</Text>
        <Switch
          value={config.api.errors}
          onValueChange={(value) => toggleSubCategory('api', 'errors', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>
    </View>
  );

  const renderOtherTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Outros Módulos</Text>
      
      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Navegação</Text>
        <Switch
          value={config.navigation}
          onValueChange={(value) => toggleCategory('navigation', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Formulários</Text>
        <Switch
          value={config.forms}
          onValueChange={(value) => toggleCategory('forms', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Imagens</Text>
        <Switch
          value={config.images}
          onValueChange={(value) => toggleCategory('images', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingLabel}>Sincronização</Text>
        <Switch
          value={config.sync}
          onValueChange={(value) => toggleCategory('sync', value)}
          trackColor={{ false: localColors.gray, true: colors.primary }}
        />
      </View>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return renderGeneralTab();
      case 'offline':
        return renderOfflineTab();
      case 'auth':
        return renderAuthTab();
      case 'api':
        return renderApiTab();
      case 'other':
        return renderOtherTab();
      default:
        return renderGeneralTab();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Painel de Controle de Logs</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tabBar}>
          {(['general', 'offline', 'auth', 'api', 'other'] as const).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                {tab === 'general' ? 'Geral' :
                 tab === 'offline' ? 'Offline' :
                 tab === 'auth' ? 'Auth' :
                 tab === 'api' ? 'API' : 'Outros'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView style={styles.content}>
          {renderTabContent()}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity onPress={resetToDefault} style={styles.resetButton}>
            <Text style={styles.resetButtonText}>Resetar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={onClose} style={styles.doneButton}>
            <Text style={styles.doneButtonText}>Concluído</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: localColors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: localColors.border,
    backgroundColor: colors.primary,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: localColors.white,
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    fontSize: 20,
    color: localColors.white,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: localColors.surface,
    borderBottomWidth: 1,
    borderBottomColor: localColors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    color: localColors.text,
    fontSize: 14,
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  tabContent: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    marginTop: 20,
    marginBottom: 15,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: localColors.border,
  },
  settingLabel: {
    fontSize: 16,
    color: localColors.text,
    flex: 1,
  },
  pickerContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  levelButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: localColors.border,
    backgroundColor: localColors.surface,
  },
  levelButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  levelButtonText: {
    color: localColors.text,
    fontSize: 12,
  },
  levelButtonTextActive: {
    color: localColors.white,
  },
  environmentButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  envButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: localColors.border,
    backgroundColor: localColors.surface,
    alignItems: 'center',
  },
  envButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  envButtonText: {
    color: localColors.text,
    fontWeight: 'bold',
  },
  envButtonTextActive: {
    color: localColors.white,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: localColors.border,
    backgroundColor: localColors.surface,
  },
  resetButton: {
    flex: 1,
    paddingVertical: 15,
    marginRight: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: localColors.error,
    backgroundColor: localColors.surface,
    alignItems: 'center',
  },
  resetButtonText: {
    color: localColors.error,
    fontWeight: 'bold',
  },
  doneButton: {
    flex: 1,
    paddingVertical: 15,
    marginLeft: 10,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  doneButtonText: {
    color: localColors.white,
    fontWeight: 'bold',
  },
});

export default LoggingControlPanel;
