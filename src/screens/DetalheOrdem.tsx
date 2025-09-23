import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Platform,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

import { fetchOrderDetails } from '../services/orderService';
import { useCacheSync } from '../context/CacheSyncContext';

import Procedimento from '../components/Procedimento';
import Comissionamento from '../components/Comissionamento';
import Assinatura from '../components/Assinatura/Assinatura';
import { OrdemDeServico } from '../types/interfaces/OsAgendadosInterfaces';
import { logError } from '../utils/logging/logger';
import { useOfflineMode } from '../hooks/useOfflineMode';
import { useOfflineData } from '../hooks/useOfflineData';
import FormularioOrdem from '../components/FormularioOrdem';

interface DetalheOrdemProps {
  route: any;
  navigation: any;
}

const DetalheOrdem: React.FC<DetalheOrdemProps> = ({ route, navigation }) => {
  const { ordemId } = route.params as { ordemId: number };
  const [activeTab, setActiveTab] = useState(0);
  const [ordem, setOrdem] = useState<OrdemDeServico | null>(null);
  const [loading, setLoading] = useState(true);
  
  const tabs = [
    { key: 'formulario', title: 'Formulário de Ordem', icon: 'description' },
    { key: 'comissionamento', title: 'Comissionamento', icon: 'check-circle' },
    { key: 'procedimento', title: 'Procedimentos', icon: 'build' },
    { key: 'assinatura', title: 'Assinatura', icon: 'edit' },
  ];

  const { isOnline, syncData } = useOfflineMode();
  // Hook para verificar dados offline
  const { isAvailable: hasOfflineData, data: offlineData } = useOfflineData(ordemId);
  // Estado para controlar o refresh
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Hook para sincronização de cache
  const { syncAllCaches, syncState: cacheSyncState } = useCacheSync();
  
  // Estado para controlar se o card está minimizado
  const [isCardMinimized, setIsCardMinimized] = useState(false);

  // Estado para controlar altura dinâmica da área de formulários
  const [formAreaHeight, setFormAreaHeight] = useState('calc(100vh - 250px)');

  // Hook para responsividade do header
  const [screenWidth, setScreenWidth] = useState(Dimensions.get('window').width);

  // Função para calcular altura baseada no estado do card
  const calculateFormAreaHeight = useCallback(() => {
    if (Platform.OS === 'web') {
      // Altura base: 100vh - header - tabs - margens
      const baseHeight = 100;
      const tabsHeight = 60;
      const margins = 20;
      
      // Altura do card varia conforme estado
      const cardHeight = isCardMinimized ? 80 : 200;
      
      const newHeight = `calc(100vh - ${baseHeight + tabsHeight + margins + cardHeight}px)`;
      setFormAreaHeight(newHeight);
    }
  }, [isCardMinimized]);

  // Efeito para recalcular altura quando o card muda
  useEffect(() => {
    calculateFormAreaHeight();
  }, [isCardMinimized, calculateFormAreaHeight]);

  // Hook para responsividade do header
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenWidth(window.width);
    });

    return () => subscription?.remove();
  }, []);



  // Carregar detalhes da OS
  useEffect(() => {
    const loadOrderDetails = async () => {
      try {
        // Verificar se há dados offline disponíveis
        if (hasOfflineData && offlineData) {
          console.log('📱 [DetalheOrdem] Usando dados offline para detalhes da OS');
          setOrdem(offlineData.orderDetails);
          setLoading(false);
          return;
        }

        // Se não há dados offline, carregar da API
        const ordemData = await fetchOrderDetails(ordemId);
        setOrdem(ordemData);
      } catch (error) {
        logError('DetalheOrdem', 'Erro ao carregar detalhes da OS', { ordemId, error });
        Alert.alert('Erro', 'Não foi possível carregar os detalhes da OS');
      } finally {
        setLoading(false);
      }
    };

    loadOrderDetails();
  }, [ordemId, hasOfflineData, offlineData]);

  // Funções para o header
  const getStatusText = () => {
    const isMobile = Platform.OS === 'ios' || Platform.OS === 'android';
    
    if (isOnline) {
      return isMobile ? 'On' : 'Online';
    }
    return isMobile ? 'Off' : 'Offline';
  };

  const getStatusColor = () => {
    if (isOnline) {
      return '#4CAF50'; // Verde para online
    }
    return '#F44336'; // Vermelho para offline
  };

  const getStatusStyle = () => {
    const baseStyle = {
      backgroundColor: '#fff',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: '#e0e0e0',
      shadowColor: '#000',
      shadowOpacity: 0.1,
      shadowRadius: 2,
      shadowOffset: { width: 0, height: 1 },
      elevation: 2,
    };

    return baseStyle;
  };

  // Função para lidar com o refresh
  const handleRefresh = useCallback(async () => {
    if (isRefreshing) return;
    
    setIsRefreshing(true);
    
    try {
      if (isOnline) {
        // Se estiver online, sincronizar com banco e atualizar caches
        
        // Buscar detalhes atualizados da OS
        if (ordemId) {
          const updatedOrder = await fetchOrderDetails(ordemId);
          if (updatedOrder) {
            setOrdem(updatedOrder);
          }
        }
        
        // Sincronizar dados offline pendentes
        await syncData();
        
        // Atualizar caches dos formulários
        await syncAllCaches();
        
      } else {
        // Se estiver offline, atualizar caches locais
        await syncAllCaches();
      }
      
    } catch (error) {
      logError('DetalheOrdem', 'Erro durante refresh', { ordemId, error });
      Alert.alert('Erro', 'Não foi possível atualizar os dados');
    } finally {
      setIsRefreshing(false);
    }
  }, [isOnline, ordemId, syncData, syncAllCaches, isRefreshing]);

  // Configurar header dinâmico
  useEffect(() => {
    const configureHeader = () => {
      try {
        // Configurar o header da rota atual
        navigation.setOptions({
          headerShown: true,
          headerTitle: `OS ${ordemId}`,
          headerTitleStyle: {
            color: '#fff',
            fontSize: 18,
            fontWeight: 'bold',
          },
          headerStyle: {
            backgroundColor: '#ff820d',
            elevation: 0,
            shadowOpacity: 0,
          },
          headerTintColor: '#fff',
          headerLeft: () => (
            <View style={styles.headerLeft}>
              <TouchableOpacity
                style={styles.menuButton}
                onPress={() => {
                  // @ts-ignore - Ignora o erro de tipo para openDrawer
                  navigation.getParent()?.openDrawer?.();
                }}
              >
                <Icon name="menu" size={24} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.navigate('Ordem de Serviços Agendados')}
              >
                <Icon name="arrow-back" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          ),
          headerRight: () => (
            <View style={styles.headerRight}>
              <TouchableOpacity
                style={[
                  styles.refreshButton,
                  isRefreshing && { opacity: 0.6 }
                ]}
                onPress={handleRefresh}
                disabled={isRefreshing}
              >
                <Icon
                  name="refresh"
                  size={20}
                  color={isRefreshing ? '#999' : '#fff'}
                />
              </TouchableOpacity>
              {/* Status */}
              <View style={getStatusStyle()}>
                <Text style={{
                  color: getStatusColor(),
                  fontSize: 16, // +2px do tamanho anterior
                  fontWeight: '700', // Mais grosso
                  textAlign: 'center',
                  letterSpacing: 0.3,
                }}>
                  {getStatusText()}
                </Text>
              </View>
            </View>
          ),
        });
      } catch (error) {
        logError('DetalheOrdem', 'Erro ao configurar header da rota', { ordemId, error });
      }
    };

    // Configurar header imediatamente
    configureHeader();
    
    // Também configurar quando a tela receber foco
    const unsubscribe = navigation.addListener('focus', () => {
      configureHeader();
    });

    // Configurar header novamente após um pequeno delay para garantir que funcione
    const timeoutId = setTimeout(() => {
      configureHeader();
    }, 100);

    return () => {
      unsubscribe();
      clearTimeout(timeoutId);
    };
  }, [navigation, isOnline, isRefreshing, screenWidth, ordemId, handleRefresh]);

  const renderTabContent = () => {
    switch (activeTab) {
      case 0:
        return <FormularioOrdem orderServiceId={ordemId} />;
      case 1:
        return <Comissionamento orderServiceId={ordemId} />;
      case 2:
        return <Procedimento orderServiceId={ordemId} />;
      case 3:
        return <Assinatura orderServiceId={ordemId} />;
      default:
        return <FormularioOrdem orderServiceId={ordemId} />;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Carregando detalhes da OS...</Text>
      </View>
    );
  }

  // Detectar se está no web
  const isWeb = Platform.OS === 'web';
  
  // Detectar se deve mostrar apenas ícones
  const shouldShowIconsOnly = screenWidth < 600;

  return (
    <View style={styles.container}>
      {/* Card de detalhes fixo (azul) - Minimizável */}
      {ordem && (
        <TouchableOpacity
          style={[
            styles.ordemCard,
            isCardMinimized && styles.ordemCardMinimized
          ]}
          onPress={() => setIsCardMinimized(!isCardMinimized)}
          activeOpacity={0.8}
        >
          {isCardMinimized ? (
            // Card minimizado - apenas nome do cliente
            <Text style={styles.ordemCardTitleMinimized}>
              {ordem.nomeCliente}
            </Text>
          ) : (
            // Card expandido - todas as informações
            <>
              <Text style={styles.ordemCardTitle}>Detalhes da Ordem</Text>
              <Text style={styles.ordemCardText}>OS: {ordem.numeroOrdemServico}</Text>
              <Text style={styles.ordemCardText}>Protocolo: {ordem.protocolo}</Text>
              <Text style={styles.ordemCardText}>Status: {ordem.status}</Text>
              <Text style={styles.ordemCardText}>Nome do Cliente: {ordem.nomeCliente}</Text>
              <Text style={styles.ordemCardText}>Endereço: {ordem.logradouro}, {ordem.bairro}, {ordem.cidade}</Text>
              <Text style={styles.ordemCardText}>Cidade: {ordem.cidade}, {ordem.uf}</Text>
            </>
          )}
        </TouchableOpacity>
      )}

      {/* Tabs fixos */}
      <View style={styles.tabContainer}>
        <View style={styles.tabRow}>
          {tabs.map((tab, index) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabButton, activeTab === index && styles.activeTabButton]}
              onPress={() => setActiveTab(index)}
            >
              <Icon
                name={tab.icon as any}
                size={shouldShowIconsOnly ? 24 : 20}
                color={activeTab === index ? '#2196f3' : '#666'}
              />
              {!shouldShowIconsOnly && (
                <Text style={[styles.tabButtonText, activeTab === index && styles.activeTabButtonText]}>
                  {tab.title}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Área de conteúdo scrollável - SOLUÇÃO ROBUSTA COM FALLBACK */}
      {isWeb ? (
        // Para web: usar div com scroll nativo e altura dinâmica
        <div 
          style={{
            backgroundColor: '#fff',
            overflow: 'auto',
            height: formAreaHeight, // Usar altura dinâmica
            minHeight: '400px', // Altura mínima para garantir funcionalidade
            padding: '16px',
            paddingBottom: '32px',
            position: 'relative',
            boxSizing: 'border-box'
          }}
        >
          {renderTabContent()}
        </div>
      ) : (
        // Para mobile: SOLUÇÃO ROBUSTA que sempre funciona
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
          <ScrollView 
            style={{ flex: 1, backgroundColor: '#fff' }}
            contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
            showsVerticalScrollIndicator={true}
            bounces={true}
            nestedScrollEnabled={true}
            scrollEnabled={true}
            alwaysBounceVertical={false}
            keyboardShouldPersistTaps="handled"
            removeClippedSubviews={false}
            scrollIndicatorInsets={{ right: 1 }}
          >
            {renderTabContent()}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff', // Mudança: fundo branco único para eliminar camadas
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
  },
  menuButton: {
    padding: 8,
    marginRight: 15,
  },
  backButton: {
    padding: 8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginRight: 16, // Adicionar margem direita para não encostar na borda
  },
  refreshButton: {
    backgroundColor: 'transparent',
    padding: 8,
    borderRadius: 20,
  },
  refreshIcon: {
    width: 24,
    height: 24,
    tintColor: '#fff',
  },
  // Card de detalhes fixo (azul) - mantido como está
  ordemCard: {
    backgroundColor: '#3f4a8e',
    margin: 16,
    padding: 16,
    borderRadius: 10,
    borderColor: '#fff',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  ordemCardMinimized: {
    padding: 8,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#fff',
    backgroundColor: '#3f4a8e',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  ordemCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  ordemCardTitleMinimized: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  ordemCardText: {
    fontSize: 14,
    color: '#fff',
    marginBottom: 5,
  },
  // Tabs fixos - mantido como está
  tabContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tabRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginHorizontal: 4,
    borderRadius: 8,
    minHeight: 48,
  },
  activeTabButton: {
    backgroundColor: '#e3f2fd',
    borderBottomWidth: 3,
    borderBottomColor: '#2196f3',
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginTop: 4,
  },
  activeTabButtonText: {
    color: '#2196f3',
    fontWeight: 'bold',
  },
  // Área de conteúdo scrollável - OTIMIZADA PARA AMBAS PLATAFORMAS
  contentContainer: {
    flex: 1,
    backgroundColor: '#fff',
    minHeight: 0, // Importante para mobile
  },
  tabContent: {
    flex: 1,
    padding: 16,
    minHeight: 0, // Importante para mobile
  },
  // Estilos específicos para web - REMOVIDOS (não são mais necessários)
});

export default DetalheOrdem;



