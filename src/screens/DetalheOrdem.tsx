import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, Dimensions, StyleSheet } from 'react-native';
import { useOfflineMode } from '../hooks/useOfflineMode';
import { OfflineResponseService } from '../services/offlineResponseService';
import { fetchOrderDetails } from '../services/orderService';
import Icon from 'react-native-vector-icons/MaterialIcons';
import FormularioOrdem from '../components/FormularioOrdem';
import Comissionamento from '../components/Comissionamento';
import Procedimento from '../components/Procedimento';
import { OrdemDeServico } from '../types/interfaces/OsAgendadosInterfaces';

interface DetalheOrdemProps {
  route: any;
  navigation: any;
}

const DetalheOrdem: React.FC<DetalheOrdemProps> = ({ route, navigation }) => {
  console.log('[DetalheOrdem] Componente renderizado');
  console.log('[DetalheOrdem] Props recebidas:', { route, navigation: !!navigation });
  
  const { ordemId } = route.params as { ordemId: number };
  const [activeTab, setActiveTab] = useState(0);
  const [ordem, setOrdem] = useState<OrdemDeServico | null>(null);
  const [loading, setLoading] = useState(true);
  
  const tabs = [
    { key: 'formulario', title: 'Formulário de Ordem', icon: 'description' },
    { key: 'comissionamento', title: 'Comissionamento', icon: 'check-circle' },
    { key: 'procedimento', title: 'Procedimentos', icon: 'build' },
  ];

  const { isOnline, hasPendingItems } = useOfflineMode();
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Debug: verificar valores do hook
  console.log('[DetalheOrdem] useOfflineMode values:', { isOnline, hasPendingItems });

  // Hook para responsividade do header
  const [screenWidth, setScreenWidth] = useState(Dimensions.get('window').width);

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
        const ordemData = await fetchOrderDetails(ordemId);
        setOrdem(ordemData);
      } catch (error) {
        console.error('Erro ao carregar detalhes da OS:', error);
        Alert.alert('Erro', 'Não foi possível carregar os detalhes da OS');
      } finally {
        setLoading(false);
      }
    };

    loadOrderDetails();
  }, [ordemId]);

  // Funções para o header
  const getStatusText = () => {
    if (isOnline) return 'Online';
    if (hasPendingItems) return 'Pendente';
    return 'Offline';
  };

  const getStatusColor = () => {
    if (isOnline) return '#4CAF50'; // Verde
    if (hasPendingItems) return '#FF9800'; // Amarelo
    return '#F44336'; // Vermelho
  };

  const handleRefresh = async () => {
    if (isRefreshing) return;

    try {
      setIsRefreshing(true);
      
      // 1. Verificar conectividade
      if (isOnline) {
        // 2. Buscar dados mais recentes do servidor
        // 3. Atualizar dados do front-end
        // 4. Atualizar cache com dados do servidor
        Alert.alert(
          'Atualização Online',
          'Dados serão sincronizados com o servidor.',
          [{ text: 'OK' }]
        );
      } else {
        // 2. Capturar dados atuais do front-end
        // 3. Atualizar cache com dados do front
        await OfflineResponseService.clearOrderCache(ordemId);
        
        Alert.alert(
          'Cache Atualizado',
          'Dados do front-end foram salvos no cache local.',
          [{ text: 'OK' }]
        );
      }

    } catch (error) {
      console.error('[DetalheOrdem] Erro durante refresh:', error);
      
      Alert.alert(
        'Erro na Atualização',
        'Ocorreu um erro durante a atualização. Tente novamente.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  // Configurar header dinâmico - Abordagem mais robusta
  useEffect(() => {
    console.log('[DetalheOrdem] Configurando header da rota');
    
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
                style={[styles.refreshButton, isRefreshing && styles.refreshButtonDisabled]}
                onPress={handleRefresh}
                disabled={isRefreshing}
              >
                <Icon
                  name="refresh"
                  size={20}
                  color={isRefreshing ? '#999' : '#fff'}
                />
              </TouchableOpacity>
              <View style={styles.statusContainer}>
                {screenWidth < 400 ? (
                  <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
                ) : (
                  <Text style={[styles.statusText, { color: getStatusColor() }]}>
                    {getStatusText()}
                  </Text>
                )}
              </View>
            </View>
          ),
        });
        
        console.log('[DetalheOrdem] Header da rota configurado com sucesso');
      } catch (error) {
        console.error('[DetalheOrdem] Erro ao configurar header da rota:', error);
      }
    };

    // Configurar header imediatamente
    configureHeader();
    
    // Também configurar quando a tela receber foco
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('[DetalheOrdem] Tela recebeu foco, reconfigurando header');
      configureHeader();
    });

    // Configurar header novamente após um pequeno delay para garantir que funcione
    const timeoutId = setTimeout(() => {
      console.log('[DetalheOrdem] Reconfigurando header após delay');
      configureHeader();
    }, 100);

    return () => {
      unsubscribe();
      clearTimeout(timeoutId);
    };
  }, [navigation, isOnline, hasPendingItems, isRefreshing, screenWidth, ordemId]);

  const renderTabContent = () => {
    switch (activeTab) {
      case 0:
        return (
          <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
            <FormularioOrdem orderServiceId={ordemId} />
          </ScrollView>
        );
      case 1:
        return (
          <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
            <Comissionamento orderServiceId={ordemId} />
          </ScrollView>
        );
      case 2:
        return (
          <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
            <Procedimento orderServiceId={ordemId} />
          </ScrollView>
        );
      default:
        return (
          <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
            <FormularioOrdem orderServiceId={ordemId} />
          </ScrollView>
        );
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Carregando detalhes da OS...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Card com informações da OS */}
      {ordem && (
        <View style={styles.ordemCard}>
          <Text style={styles.ordemTitle}>Detalhes da Ordem</Text>
          <Text style={styles.ordemText}>OS: {ordem.numeroOrdemServico}</Text>
          <Text style={styles.ordemText}>Protocolo: {ordem.protocolo}</Text>
          <Text style={styles.ordemText}>Status: {ordem.status}</Text>
          <Text style={styles.ordemText}>Nome do Cliente: {ordem.nomeCliente}</Text>
          <Text style={styles.ordemText}>Endereço: {ordem.logradouro}, {ordem.bairro}, {ordem.cidade}</Text>
          <Text style={styles.ordemText}>Cidade: {ordem.cidade}, {ordem.uf}</Text>
        </View>
      )}

      {/* Tab Navigation */}
      <View style={styles.tabBar}>
        {tabs.map((tab, index) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === index && styles.activeTab]}
            onPress={() => setActiveTab(index)}
          >
            <Icon
              name={tab.icon as any}
              size={20}
              color={activeTab === index ? '#3f4a8e' : '#666'}
            />
            <Text style={[styles.tabText, activeTab === index && styles.activeTabText]}>
              {tab.title}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab Content */}
      <View style={styles.tabContentContainer}>
        {renderTabContent()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
    marginRight: 10,
  },
  statusContainer: {
    marginRight: 15,
    alignItems: 'center',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  refreshButton: {
    backgroundColor: '#ff820d',
    padding: 8,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshButtonDisabled: {
    backgroundColor: '#ccc',
  },
  ordemCard: {
    backgroundColor: '#3f4a8e',
    padding: 20,
    margin: 16,
    borderRadius: 10,
    borderColor: '#fff',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  ordemTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  ordemText: {
    fontSize: 14,
    color: '#fff',
    marginBottom: 5,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#3f4a8e',
  },
  tabText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#3f4a8e',
    fontWeight: '600',
  },
  tabContentContainer: {
    flex: 1,
    minHeight: 0, // IMPORTANTE para ScrollView funcionar no web
  },
  tabContent: {
    flex: 1,
    padding: 16,
    minHeight: 0, // IMPORTANTE para ScrollView funcionar no web
  },
});

export default DetalheOrdem;



