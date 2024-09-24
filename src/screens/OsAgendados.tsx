import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { fetchUsers } from '../services/buscarOs';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../types/NavigationTypes';

// Interface para a resposta da API
interface ApiResponse {
  items: OrdemDeServico[];
}

interface OrdemDeServico {
  id: number;
  clienteId: number;
  protocolo: string;
  dataSolicitacao: string;
  status: string;
  nomeCliente: string;
  endereco: string;
  complemento?: string;
  CEP: string;
  bairro: string;
  cidade: string;
  uf: string;
  capacidade: number;
  condensadores: number;
  evaporadores: number;
  dataAtendimento: string;
  dataLote: string;
  tecnicoId: number;
  instaladorId: number;
}

const OsAgendados: React.FC = () => {
  const [ordens, setOrdensDeServico] = useState<OrdemDeServico[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response: ApiResponse = await fetchUsers();
        console.log(response); // Adicione este log para verificar a estrutura da resposta
        const { items } = response;
        setOrdensDeServico(items);
      } catch (err) {
        setError('Erro ao carregar ordens de serviço');
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, []);

  React.useLayoutEffect(() => {
    
      navigation.setOptions({ title: `Todas as ordens:` });
    
  }, [navigation]);

  if (loading) return <Text>Carregando detalhes...</Text>;
  if (error) return <Text>{error}</Text>;

  const renderItem = ({ item }: { item: OrdemDeServico }) => {
    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigation.navigate('DetalheOrdem', { ordemId: item.id })}
      >
        <Text style={styles.cardTitle}>ID: {item.id}</Text>
        <Text>Protocolo: {item.protocolo}</Text>
        <Text>Status: {item.status}</Text>
        <Text>Nome do Cliente: {item.nomeCliente}</Text>
        <Text>Endereço: {item.endereco}</Text>
      </TouchableOpacity>
    );
  };

  if (loading) return <Text>Carregando...</Text>;
  if (error) return <Text>{error}</Text>;

  return (
    <View style={styles.container}>
      <FlatList
        data={ordens}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
  },
  card: {
    backgroundColor: '#f9f9f9',
    padding: 20,
    marginVertical: 8,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
});

export default OsAgendados;
