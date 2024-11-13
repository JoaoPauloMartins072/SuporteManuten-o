import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Button } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../types/NavigationTypes';
import { OrdemDeServicoApiResponse, OrdemDeServico } from '../types/interfaces/OsAgendadosInterfaces';
import { fetchUsers } from '../services/orderService';

const OsAgendados: React.FC = () => {
  const [ordens, setOrdensDeServico] = useState<OrdemDeServico[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<Date | null>(null);
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);

  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  // Função para filtrar as ordens de serviço com base no mês e ano
  const filterOrdens = (date: Date | null) => {
    const now = new Date();
    const nextMonth = new Date(now);
    nextMonth.setMonth(now.getMonth() + 1);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), 0); // Último dia do próximo mês

    if (date) {
      const selectedStartOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const selectedEndOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0); // Último dia do mês selecionado
      return ordens.filter((ordem) => {
        const ordemDate = new Date(ordem.dataAtendimento);
        return ordemDate >= selectedStartOfMonth && ordemDate <= selectedEndOfMonth;
      });
    }

    return ordens.filter((ordem) => {
      const ordemDate = new Date(ordem.dataAtendimento);
      return ordemDate >= startOfMonth && ordemDate <= endOfMonth;
    });
  };

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response: OrdemDeServicoApiResponse = await fetchUsers();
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

  useEffect(() => {
    // Ao inicializar, mostramos as ordens do mês atual até o próximo mês
    setSelectedMonth(new Date()); // Atualiza o mês selecionado para o mês atual
  }, []);

  const showDatePicker = () => {
    console.log('Abrindo DatePicker'); // Debug
    setDatePickerVisibility(true);
  };

  const hideDatePicker = () => {
    console.log('Fechando DatePicker'); // Debug
    setDatePickerVisibility(false);
  };

  const handleConfirm = (date: Date) => {
    console.log('Data selecionada:', date); // Debug
    setSelectedMonth(date);
    hideDatePicker();
  };

  const filteredOrdens = filterOrdens(selectedMonth); // Filtra as ordens com base no mês selecionado

  console.log('Ordens filtradas:', filteredOrdens); // Debug

  const renderItem = ({ item }: { item: OrdemDeServico }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('DetalheOrdem', { ordemId: item.id })}
    >
      <Text style={styles.cardTitle}>ID: {item.id}</Text>
      <Text style={styles.cardText}>Protocolo: {item.protocolo}</Text>
      <Text style={styles.cardText}>Status: {item.status}</Text>
      <Text style={styles.cardText}>Nome do Cliente: {item.nomeCliente}</Text>
      <Text style={styles.cardText}>Endereço: {item.endereco}</Text>
    </TouchableOpacity>
  );

  if (loading) return <Text>Carregando detalhes...</Text>;
  if (error) return <Text>{error}</Text>;

  return (
    <View style={styles.container}>
      <Button title="Selecionar Mês" onPress={showDatePicker} />
      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="date"
        onConfirm={handleConfirm}
        onCancel={hideDatePicker}
      />
      <FlatList
        data={filteredOrdens}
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
