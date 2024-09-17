import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

const mockData = [
  { id: '1', title: 'Ordem de Serviço 1', description: 'Descrição da OS 1' },
  { id: '2', title: 'Ordem de Serviço 2', description: 'Descrição da OS 2' },
  { id: '3', title: 'Ordem de Serviço 3', description: 'Descrição da OS 3' },
  { id: '4', title: 'Ordem de Serviço 4', description: 'Descrição da OS 4' },
  { id: '5', title: 'Ordem de Serviço 5', description: 'Descrição da OS 5' },
  { id: '6', title: 'Ordem de Serviço 6', description: 'Descrição da OS 6' },
  { id: '7', title: 'Ordem de Serviço 7', description: 'Descrição da OS 7' },
  // Adicione mais ordens conforme necessário
];

const OsAgendados = () => {
  const [data, setData] = useState(mockData); // No futuro, o dado virá da API
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5); // Definindo o número de cards por página

  // Calcular o início e o fim da página atual
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = data.slice(indexOfFirstItem, indexOfLastItem);
  const nextPage = () => {
    if (currentPage * itemsPerPage < data.length) {
      setCurrentPage((prevPage) => prevPage + 1);
    }
  };

  // Página anterior
  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prevPage) => prevPage - 1);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text>{item.description}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={currentItems}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
      />
      <View style={styles.pagination}>
        <TouchableOpacity onPress={prevPage} style={styles.paginationButton}>
          <Text>Anterior</Text>
        </TouchableOpacity>
        <Text>Página {currentPage}</Text>
        <TouchableOpacity onPress={nextPage} style={styles.paginationButton}>
          <Text>Próxima</Text>
        </TouchableOpacity>
      </View>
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
    elevation: 2, // Para Android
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