import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRoute, useNavigation, NavigationProp } from '@react-navigation/native';
import FormularioOrdem from '../components/FormularioOrdem';
import Comissionamento from '../components/Comissionamento';
import CustomScrollView from '../components/CustomScrollView';
import Procedimento from '../components/Procedimento';
import { OrdemDeServico } from '../types/interfaces/OsAgendadosInterfaces';
import { fetchOrderDetails } from '../services/orderService';
import { RootStackParamList } from '../types/interfaces/RootStackParamList';


const DetalheOrdem: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  
  // Tipagem do parâmetro recebido (ordemId)
  const { ordemId } = route.params as { ordemId: number };

  const [ordem, setOrdem] = useState<OrdemDeServico | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOrderDetails = async () => {
      try {
        const ordemData = await fetchOrderDetails(ordemId);
        //console.log('Ordem recebida:', ordemData);
        setOrdem(ordemData);
      } catch (err) {
        setError('Erro ao carregar detalhes da ordem');
        navigation.navigate('Ordem de Serviços Agendados')
      } finally {
        setLoading(false);
      }
    };
    loadOrderDetails();
  }, [ordemId]);

  React.useLayoutEffect(() => {
    if (ordem) {
      navigation.setOptions({ title: `Ordem de Serviço Número: ${ordem.id}` });
    }
  }, [navigation, ordem]);

  if (loading) return <Text>Carregando detalhes...</Text>;
  if (error) return <Text>{error}</Text>;

  return (
    <CustomScrollView>
      {ordem ? (
        <>
          <View style={styles.card}>
            <Text style={styles.title}>Detalhes da Ordem</Text>
            <Text style={styles.text}>ID: {ordem.id}</Text>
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
