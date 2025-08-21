import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { usePlatform } from '../../hooks/usePlatform';
import { useResponsive } from '../../hooks/useResponsive';

interface TabItem {
  id: string;
  icon: string;
  label: string;
  isActive?: boolean;
  onPress: () => void;
}

interface ResponsiveNavigationProps {
  tabs: TabItem[];
  activeTab: string;
  onTabPress: (tabId: string) => void;
}

/**
 * Navegação responsiva que adapta automaticamente para mobile/web
 * Mobile/Tela pequena: Apenas ícones
 * Web/Tela grande: Ícones + texto
 */
const ResponsiveNavigation: React.FC<ResponsiveNavigationProps> = ({
  tabs,
  activeTab,
  onTabPress,
}) => {
  const { shouldUseMobileUI } = usePlatform();
  const { isSmall } = useResponsive();

  // Decidir se deve mostrar apenas ícones
  const shouldShowIconsOnly = shouldUseMobileUI() || isSmall;

  return (
    <View style={styles.container}>
      <View style={styles.tabContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[
              styles.tab,
              tab.id === activeTab && styles.activeTab,
            ]}
            onPress={() => onTabPress(tab.id)}
            activeOpacity={0.7}
          >
            {/* Ícone sempre visível */}
            <Text style={[
              styles.tabIcon,
              tab.id === activeTab && styles.activeTabIcon,
            ]}>
              {tab.icon}
            </Text>

            {/* Texto condicional baseado no tamanho da tela */}
            {!shouldShowIconsOnly && (
              <Text style={[
                styles.tabLabel,
                tab.id === activeTab && styles.activeTabLabel,
              ]}>
                {tab.label}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Indicador de aba ativa */}
      <View style={styles.activeIndicator}>
        <View style={styles.indicatorLine} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
    minHeight: 60,
    justifyContent: 'center',
  },
  activeTab: {
    backgroundColor: 'transparent',
  },
  tabIcon: {
    fontSize: 24,
    color: '#666',
    marginBottom: 4,
  },
  activeTabIcon: {
    color: '#3f4a8e',
  },
  tabLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 2,
  },
  activeTabLabel: {
    color: '#3f4a8e',
    fontWeight: '600',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#3f4a8e',
  },
  indicatorLine: {
    height: '100%',
    backgroundColor: '#3f4a8e',
    width: '33.33%', // Para 3 abas
    marginLeft: '0%', // Será ajustado dinamicamente
  },
});

export default ResponsiveNavigation;
