import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { FlatList } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { IAgendamento } from '../types/interfaces/IAgendamento';
import { fetchSchedule } from '../services/orderService';
import { formatDate } from '../utils/date-utils';
import { DatePicker } from '../components/conditional';
import { RootStackParamList } from '../types/interfaces/NavigationTypes';

const OsAgendados: React.FC = () => {
  const [ordens, setOrdensDeServico] = useState<IAgendamento[]>([]);
  const [filteredOrdens, setFilteredOrdens] = useState<IAgendamento[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const filterOrdensByDate = (date: Date | null) => {
    if (!date) {
      setFilteredOrdens(ordens); // Sem filtro, exibe todas as ordens
      return;
    }

    // Filtrar por data específica (mesmo dia)
    const filtered = ordens.filter((ordem) => {
      const ordemDate = new Date(ordem.dataAgendamento);
      return (
        ordemDate.getDate() === date.getDate() &&
        ordemDate.getMonth() === date.getMonth() &&
        ordemDate.getFullYear() === date.getFullYear()
      );
    });

    setFilteredOrdens(filtered);
  };

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);

        const schedules = await fetchSchedule();
        
        if (Array.isArray(schedules)) {
          setOrdensDeServico(schedules);
          setFilteredOrdens(schedules);
        } else {
          setOrdensDeServico([]);
          setFilteredOrdens([]);
        }
      } catch (err) {
        setError('Erro ao carregar ordens de serviço');
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const handleDateChange = (date: Date | null) => {
    setSelectedDate(date);
    filterOrdensByDate(date);
  };

  const clearFilter = () => {
    setSelectedDate(null);
    setFilteredOrdens(ordens);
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
      {/* Filtro por Data */}
      <View style={styles.filterContainer}>
        <Text style={styles.filterTitle}>Filtrar por Data:</Text>
        <DatePicker
          value={selectedDate}
          onChange={handleDateChange}
          placeholder="Selecione uma data"
          label="Data da OS"
          mode="date"
        />
        
        {selectedDate && (
          <TouchableOpacity style={styles.clearFilterButton} onPress={clearFilter}>
            <Text style={styles.clearFilterText}>Limpar Filtro</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Informações do Filtro */}
      {selectedDate && (
        <View style={styles.filterInfo}>
          <Text style={styles.filterInfoText}>
            📅 Mostrando OSs de: {selectedDate.toLocaleDateString('pt-BR')}
          </Text>
          <Text style={styles.filterInfoText}>
            📊 Total: {filteredOrdens.length} ordem(s)
          </Text>
        </View>
      )}

      {/* Lista de OSs */}
      <FlatList
        data={filteredOrdens}
        renderItem={renderItem}
        keyExtractor={(item) => item.ordemServicoId.toString()}
        style={styles.list}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  filterContainer: {
    backgroundColor: '#fff',
    padding: 16,
    margin: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  clearFilterButton: {
    backgroundColor: '#ff6b6b',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 12,
  },
  clearFilterText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  filterInfo: {
    backgroundColor: '#e3f2fd',
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 6,
  },
  filterInfoText: {
    fontSize: 14,
    color: '#1976d2',
    textAlign: 'center',
    marginBottom: 4,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#3f4a8e', // Restaurado para azul original
    padding: 20, // Restaurado padding original
    marginVertical: 8, // Restaurado margin original
    borderRadius: 10, // Restaurado borderRadius original
    borderColor: '#fff', // Restaurado borderColor original
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2, // Restaurado shadowOpacity original
    shadowRadius: 4,
    elevation: 4, // Restaurado elevation original
  },
  cardTitle: {
    fontSize: 18, // Restaurado fontSize original
    fontWeight: 'bold',
    color: '#fff', // Restaurado para branco (era azul)
    marginBottom: 5, // Restaurado marginBottom original
  },
  cardText: {
    fontSize: 14,
    color: '#fff', // Restaurado para branco (era cinza)
    marginBottom: 5, // Restaurado marginBottom original
  },
});

export default OsAgendados;
