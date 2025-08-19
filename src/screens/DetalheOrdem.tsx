import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRoute, useNavigation, NavigationProp } from '@react-navigation/native';
import FormularioOrdem from '../components/FormularioOrdem';
import Comissionamento from '../components/Comissionamento';
import CustomScrollView from '../components/CustomScrollView';
import Procedimento from '../components/Procedimento';
import { OrdemDeServico } from '../types/interfaces/OsAgendadosInterfaces';
import { fetchOrderDetails } from '../services/orderService';
import { RootStackParamList } from '../types/interfaces/NavigationTypes';
import { useError } from '../context/ErrorContext';
import { useOfflineMode } from '../hooks/useOfflineMode';

const DetalheOrdem: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { showError } = useError();
  // Tipagem do parâmetro recebido (ordemId)
  const { ordemId } = route.params as { ordemId: number };

  const [ordem, setOrdem] = useState<OrdemDeServico | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Inicializar modo offline
  useOfflineMode();

  useEffect(() => {
    const loadOrderDetails = async () => {
      try {
        const ordemData = await fetchOrderDetails(ordemId);
        setOrdem(ordemData);
      } catch (err) {
        navigation.navigate('Ordem de Serviços Agendados')
        if (err instanceof Error) {
          showError(err.message);
        }
        
      } finally {
        setLoading(false);
      }
    };
    loadOrderDetails();
  }, [ordemId]);

  React.useLayoutEffect(() => {
    if (ordem) {
      // Modifica o header do Drawer para ser dinâmico
      navigation.getParent()?.setOptions({
        title: `Detalhes Ordem: OS ${ordem.numeroOrdemServico}`,
        headerLeft: () => (
          <View style={styles.headerLeftContainer}>
            <Text 
              style={styles.hamburgerIcon}
              onPress={() => {
                // @ts-ignore - Ignora o erro de tipo para openDrawer
                navigation.getParent()?.openDrawer?.();
              }}
            >
              ☰
            </Text>
            <Text 
              style={styles.backButton}
              onPress={handleBackPress}
            >
              ←
            </Text>
          </View>
        ),
      });
    }
  }, [navigation, ordem]);

  // Restaura o header original quando sair da tela
  useEffect(() => {
    return () => {
      // Restaura o header original do Drawer
      navigation.getParent()?.setOptions({
        title: 'Ordem de Serviços Agendados',
        headerLeft: undefined, // Remove o botão voltar, volta o hamburger padrão
      });
    };
  }, [navigation]);

  // Também restaura quando navegar de volta
  const handleBackPress = () => {
    // Restaura o header antes de navegar
    navigation.getParent()?.setOptions({
      title: 'Ordem de Serviços Agendados',
      headerLeft: undefined,
    });
    navigation.navigate('Ordem de Serviços Agendados');
  };

  if (loading) return <Text>Carregando detalhes...</Text>;

  return (
    <CustomScrollView>
      {ordem ? (
        <>
          <View style={styles.card}>
            <Text style={styles.title}>Detalhes da Ordem</Text>
            <Text style={styles.text}>OS: {ordem.numeroOrdemServico}</Text>
            <Text style={styles.text}>Protocolo: {ordem.protocolo}</Text>
            <Text style={styles.text}>Status: {ordem.status}</Text>
            <Text style={styles.text}>Nome do Cliente: {ordem.nomeCliente}</Text>
            <Text style={styles.text}>Endereço: {ordem.logradouro}, {ordem.bairro}, {ordem.cidade}</Text>
            <Text style={styles.text}>Cidade: {ordem.cidade}, {ordem.uf}</Text>
          </View>

          <FormularioOrdem orderServiceId={ordem.id} />
          <Comissionamento orderServiceId={ordem.id} /> 
          <Procedimento orderServiceId={ordem.id} />
        </>
      ) : (
        <Text>Ordem não encontrada.</Text>
      )}
    </CustomScrollView>
  );
};

const styles = StyleSheet.create({
  // Estilos do header dinâmico
  headerLeftContainer: {
    marginLeft: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  hamburgerIcon: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 5,
  },
  backButton: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  
  // Estilos existentes
  card: {
    backgroundColor: '#3f4a8e',
    padding: 20,
    marginVertical: 8,
    borderRadius: 10,
    borderColor: '#fff',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  text: {
    fontSize: 14,
    color: '#fff',
    marginBottom: 5,
  },
});

export default DetalheOrdem;



