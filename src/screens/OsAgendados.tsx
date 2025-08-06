import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Button } from 'react-native';
import { FlatList } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { IAgendamento } from '../types/interfaces/IAgendamento';
import { fetchSchedule } from '../services/orderService';
import { formatDate } from '../utils/date-utils';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { RootStackParamList } from '../types/interfaces/NavigationTypes';


const OsAgendados: React.FC = () => {
  const [ordens, setOrdensDeServico] = useState<IAgendamento[]>([]);
  const [filteredOrdens, setFilteredOrdens] = useState<IAgendamento[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<Date | null>(null);
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);

  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const filterOrdensByMonth = (date: Date | null) => {
    if (!date) {
      setFilteredOrdens(ordens); // Sem filtro, exibe todas as ordens
      return;
    }

    const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0); // Último dia do mês selecionado

    const filtered = ordens.filter((ordem) => {
      const ordemDate = new Date(ordem.dataAgendamento);
      return ordemDate >= startOfMonth && ordemDate <= endOfMonth;
    });

    setFilteredOrdens(filtered);
  };

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);

        const schedules = await fetchSchedule();
        console.log(" OS recebidas do backend:", schedules);
        setOrdensDeServico(schedules);
        setFilteredOrdens(schedules); // Inicializa sem filtro

         if (Array.isArray(schedules)) {
        setOrdensDeServico(schedules);
        setFilteredOrdens(schedules);
      } else {
        console.error('Resposta da API não é um array:', schedules);
        setFilteredOrdens([]);
      }
      
      } catch (err) {
        console.error(' Erro ao carregar ordens de serviço:', err);
        setError('Erro ao carregar ordens de serviço');
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const showDatePicker = () => {
    setDatePickerVisibility(true);
  };

  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };

  const handleConfirm = (date: Date) => {
    setSelectedMonth(date);
    filterOrdensByMonth(date);
    hideDatePicker();
  };

  const renderItem = ({ item }: { item: IAgendamento }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('DetalheOrdem', { ordemId: item.ordemServicoId })}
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
      <Button title="Selecionar Mês" onPress={showDatePicker} />
      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="date"
        onConfirm={handleConfirm}
        onCancel={hideDatePicker}
      />
      <FlatList
  data={Array.isArray(filteredOrdens)
    ? filteredOrdens.filter(
        (item) =>
          item &&
          item.ordemServicoId &&
          item.ordemServicoNumero &&
          item.protocolo &&
          item.nomeCliente &&
          item.endereco &&
          item.dataAgendamento &&
          item.status
      )
    : []} // se não for array, evita o crash
  renderItem={renderItem}
  keyExtractor={(item, index) =>
    item?.ordemServicoId?.toString?.() ?? `ordem-${index}`
  }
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
