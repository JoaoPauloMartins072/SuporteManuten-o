import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FlatList } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../types/NavigationTypes';
import { OrdemDeServico } from '../types/interfaces/OsAgendadosInterfaces';
import { fetchSchedule, fetchAllOrderDetails } from '../services/orderService';
import { IAgendamento } from '../types/interfaces/IAgendamento';
import { formatDate } from '../utils/date-utils';

const OsAgendados: React.FC = () => {
  const [ordens, setOrdensDeServico] = useState<IAgendamento[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  useEffect(() => {
    const loadOrders = async () => {
      try {
        //console.log("🚀 Iniciando carregamento das ordens de serviço...");
        setLoading(true);

        //console.log("📋 Chamando fetchSchedule para obter IDs das ordens...");
        const schedules = await fetchSchedule();
        console.log("📋 IDs das ordens recebidos: ", schedules);
        //console.log("📋 Ordem IDs recebidos (validados):", ordemIds);

        setOrdensDeServico(schedules); 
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

  const renderItem = ({ item }: { item: IAgendamento }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('DetalheOrdem', { ordemId: item.ordemServicoNumero })}
    >
      <Text style={styles.cardTitle}>Data: {formatDate(item.dataAgendamento)}</Text>
      <Text style={styles.cardText}>OS: {item.ordemServicoNumero}</Text>
      <Text style={styles.cardText}>Protocolo: {item.protocolo}</Text>
      <Text style={styles.cardText}>Status: {item.status}</Text>
      <Text style={styles.cardText}>Nome do Cliente: {item.nomeCliente}</Text>
      <Text style={styles.cardText}>Endereço: {item.endereco}</Text>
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
