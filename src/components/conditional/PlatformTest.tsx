import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { usePlatform } from '../../hooks/usePlatform';

/**
 * Componente de teste para verificar a detecção de plataforma
 * Deve mostrar informações corretas em mobile e web
 */
const PlatformTest: React.FC = () => {
  const platform = usePlatform();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🧪 Teste de Detecção de Plataforma</Text>
      
      <View style={styles.infoContainer}>
        <Text style={styles.label}>Plataforma Detectada:</Text>
        <Text style={styles.value}>{platform.platform}</Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.label}>É Mobile:</Text>
        <Text style={[styles.value, platform.isMobile ? styles.true : styles.false]}>
          {platform.isMobile ? '✅ SIM' : '❌ NÃO'}
        </Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.label}>É Web:</Text>
        <Text style={[styles.value, platform.isWeb ? styles.true : styles.false]}>
          {platform.isWeb ? '✅ SIM' : '❌ NÃO'}
        </Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.label}>Tela Pequena:</Text>
        <Text style={[styles.value, platform.isSmall ? styles.true : styles.false]}>
          {platform.isSmall ? '✅ SIM' : '❌ NÃO'}
        </Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.label}>Usar UI Mobile:</Text>
        <Text style={[styles.value, platform.shouldUseMobileUI() ? styles.true : styles.false]}>
          {platform.shouldUseMobileUI() ? '✅ SIM' : '❌ NÃO'}
        </Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.label}>Usar UI Web:</Text>
        <Text style={[styles.value, platform.shouldUseWebUI() ? styles.true : styles.false]}>
          {platform.shouldUseWebUI() ? '✅ SIM' : '❌ NÃO'}
        </Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.label}>Dispositivo Touch:</Text>
        <Text style={[styles.value, platform.isTouchDevice ? styles.true : styles.false]}>
          {platform.isTouchDevice ? '✅ SIM' : '❌ NÃO'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    margin: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3f4a8e',
    textAlign: 'center',
    marginBottom: 20,
  },
  infoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  true: {
    color: '#4caf50',
  },
  false: {
    color: '#f44336',
  },
});

export default PlatformTest;
