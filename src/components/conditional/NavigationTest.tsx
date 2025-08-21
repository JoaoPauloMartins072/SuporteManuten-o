import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import ResponsiveNavigation from './ResponsiveNavigation';
import { usePlatform } from '../../hooks/usePlatform';
import { useResponsive } from '../../hooks/useResponsive';

/**
 * Componente de teste para a navegação responsiva
 * Demonstra como funciona em diferentes tamanhos de tela
 */
const NavigationTest: React.FC = () => {
  const [activeTab, setActiveTab] = useState('formulario');
  const { shouldUseMobileUI } = usePlatform();
  const { isSmall, dimensions } = useResponsive();

  // Configuração das abas
  const tabs = [
    {
      id: 'formulario',
      icon: '📋',
      label: 'Formulário Ordem',
      onPress: () => setActiveTab('formulario'),
    },
    {
      id: 'comissionamento',
      icon: '✅',
      label: 'Comissionamento',
      onPress: () => setActiveTab('comissionamento'),
    },
    {
      id: 'procedimento',
      icon: '🔧',
      label: 'Procedimento',
      onPress: () => setActiveTab('procedimento'),
    },
  ];

  // Conteúdo das abas
  const tabContent = {
    formulario: {
      title: '📋 Formulário Ordem',
      content: 'Conteúdo do formulário principal da ordem de serviço...',
      color: '#e3f2fd',
    },
    comissionamento: {
      title: '✅ Comissionamento',
      content: 'Conteúdo do formulário de comissionamento...',
      color: '#e8f5e8',
    },
    procedimento: {
      title: '🔧 Procedimento',
      content: 'Conteúdo do formulário de procedimento...',
      color: '#fff3e0',
    },
  };

  const currentContent = tabContent[activeTab as keyof typeof tabContent];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🧭 Teste de Navegação Responsiva</Text>
      
      {/* Informações da Plataforma */}
      <View style={styles.platformInfo}>
        <Text style={styles.subtitle}>📱 Informações da Plataforma:</Text>
        <Text style={styles.info}>• Usar UI Mobile: {shouldUseMobileUI() ? '✅ Sim' : '❌ Não'}</Text>
        <Text style={styles.info}>• Tela Pequena: {isSmall ? '✅ Sim' : '❌ Não'}</Text>
        <Text style={styles.info}>• Largura da Tela: {dimensions.width}px</Text>
        <Text style={styles.info}>• Altura da Tela: {dimensions.height}px</Text>
      </View>

      {/* Navegação Responsiva */}
      <View style={styles.navigationSection}>
        <Text style={styles.subtitle}>🧭 Navegação Responsiva:</Text>
        <Text style={styles.instruction}>
          {shouldUseMobileUI() || isSmall 
            ? '📱 Modo Mobile/Tela Pequena: Apenas ícones visíveis'
            : '💻 Modo Web/Tela Grande: Ícones + texto visíveis'
          }
        </Text>
        
        <ResponsiveNavigation
          tabs={tabs}
          activeTab={activeTab}
          onTabPress={setActiveTab}
        />
      </View>

      {/* Conteúdo da Aba Ativa */}
      <View style={[styles.contentSection, { backgroundColor: currentContent.color }]}>
        <Text style={styles.contentTitle}>{currentContent.title}</Text>
        <Text style={styles.contentText}>{currentContent.content}</Text>
        
        <View style={styles.tabInfo}>
          <Text style={styles.tabInfoText}>
            Aba ativa: <Text style={styles.highlight}>{activeTab}</Text>
          </Text>
        </View>
      </View>

      {/* Instruções */}
      <View style={styles.instructions}>
        <Text style={styles.instructionsTitle}>💡 Como Funciona:</Text>
        <Text style={styles.instruction}>
          • <Text style={styles.highlight}>Mobile/Tela Pequena</Text>: Mostra apenas ícones para economizar espaço
        </Text>
        <Text style={styles.instruction}>
          • <Text style={styles.highlight}>Web/Tela Grande</Text>: Mostra ícones + texto para melhor usabilidade
        </Text>
        <Text style={styles.instruction}>
          • <Text style={styles.highlight}>Automático</Text>: Detecta plataforma e tamanho da tela
        </Text>
        <Text style={styles.instruction}>
          • <Text style={styles.highlight}>Responsivo</Text>: Adapta em tempo real ao redimensionar a tela
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3f4a8e',
    textAlign: 'center',
    marginVertical: 20,
  },
  platformInfo: {
    backgroundColor: '#e3f2fd',
    padding: 16,
    borderRadius: 8,
    margin: 16,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1976d2',
    marginBottom: 12,
  },
  info: {
    fontSize: 14,
    color: '#1976d2',
    marginBottom: 4,
  },
  navigationSection: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    margin: 16,
    marginBottom: 8,
  },
  instruction: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  contentSection: {
    padding: 20,
    borderRadius: 8,
    margin: 16,
    marginBottom: 8,
  },
  contentTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  contentText: {
    fontSize: 16,
    color: '#555',
    lineHeight: 24,
    textAlign: 'center',
  },
  tabInfo: {
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 6,
    alignItems: 'center',
  },
  tabInfoText: {
    fontSize: 14,
    color: '#333',
  },
  highlight: {
    fontWeight: 'bold',
    color: '#3f4a8e',
  },
  instructions: {
    backgroundColor: '#fff3e0',
    padding: 16,
    borderRadius: 8,
    margin: 16,
    marginBottom: 20,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f57c00',
    marginBottom: 12,
  },
  instruction: {
    fontSize: 14,
    color: '#f57c00',
    marginBottom: 6,
  },
});

export default NavigationTest;
