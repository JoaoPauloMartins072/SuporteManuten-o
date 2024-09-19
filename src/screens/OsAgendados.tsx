import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { fetchUsers } from '../services/buscarOs';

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
  const [ordens, setOrdensDeServico] = useState<OrdemDeServico[]>([]); // Mantém o tipo OrdemDeServico[]
  const [totalItems, setTotalItems] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response: ApiResponse = await fetchUsers(); // Chama a API com a paginação
        const { items } = response;
        console.log('Dados recebidos:', response);
        console.log('Itens recebidos:', items);
        if (response.items && response.items.length > 0) {
          setOrdensDeServico(response.items); // Define as ordens de serviço com os itens da resposta
       
        } else {
          setError('Dados de ordem de serviço não encontrados');
        }
      } catch (err) {
        setError('Erro ao carregar ordens de serviço');
        console.error('Erro ao carregar ordens de serviço:', err);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, [pageNumber, pageSize]);

  if (loading) return <Text>Carregando...</Text>;
  if (error) return <Text>{error}</Text>;

  const renderItem = ({ item }: { item: OrdemDeServico }) => {
    return (
      <View style={styles.card}>
        <Text style={styles.cardTitle}>ID: {item.id}</Text>
        <Text>Protocolo: {item.protocolo}</Text>
        <Text>Status: {item.status}</Text>
        <Text>Nome do Cliente: {item.nomeCliente}</Text>
        <Text>Endereço: {item.endereco}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={ordens} // Passa diretamente o estado ordens
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()} // Use o ID para a chave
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
  pagination: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
  },
  paginationButton: {
    backgroundColor: '#007BFF',
    padding: 10,
    borderRadius: 5,
  },
  paginationButtonText: {
    color: '#FFF',
  },
});

export default OsAgendados;
