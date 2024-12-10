import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../types/NavigationTypes';
import { OrdemDeServico } from '../types/interfaces/OsAgendadosInterfaces';
import { fetchSchedule, fetchAllOrderDetails } from '../services/orderService';

const OsAgendados: React.FC = () => {
  const [ordens, setOrdensDeServico] = useState<OrdemDeServico[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  useEffect(() => {
    const loadOrders = async () => {
      try {
        //console.log("🚀 Iniciando carregamento das ordens de serviço...");
        setLoading(true);

        //console.log("📋 Chamando fetchSchedule para obter IDs das ordens...");
        const ordemIds = await fetchSchedule();
        //console.log("📋 Ordem IDs recebidos (validados):", ordemIds);

        if (ordemIds.length === 0) {
          console.warn("⚠️ Nenhum ID de ordem encontrado.");
          setOrdensDeServico([]);
          return;
        }

        //console.log("🔍 Buscando detalhes de todas as ordens...");
        const ordemDetails = await fetchAllOrderDetails(ordemIds);
        //console.log("✅ Detalhes das ordens carregados:", ordemDetails);

        setOrdensDeServico(ordemDetails);
      } catch (err) {
        console.error("❌ Erro ao carregar ordens de serviço:", err);
        setError('Erro ao carregar ordens de serviço');
      } finally {
        setLoading(false);
        //console.log("📌 Finalizado o carregamento das ordens.");
      }
    };

    loadOrders();
  }, []);

  const renderItem = ({ item }: { item: OrdemDeServico }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('DetalheOrdem', { ordemId: item.id })}
    >
      <Text style={styles.cardTitle}>ID: {item.id}</Text>
      <Text style={styles.cardText}>Protocolo: {item.protocolo}</Text>
      <Text style={styles.cardText}>Status: {item.status}</Text>
      <Text style={styles.cardText}>Nome do Cliente: {item.nomeCliente}</Text>
      <Text style={styles.cardText}>Endereço: {item.logradouro}, {item.bairro}, {item.cidade}</Text>
    </TouchableOpacity>
  );

  if (loading) return <Text>Carregando ordens de serviço...</Text>;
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
    backgroundColor: '#3f4a8e',
    padding: 20,
    marginVertical: 8,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  cardText: {
    fontSize: 14,
    color: '#fff',
  },
});

export default OsAgendados;
