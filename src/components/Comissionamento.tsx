import React, { useEffect, useState } from 'react';
import { View, Text, Switch, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../../assets/theme';
import { fetchQuizImages } from '../services/buscarOs';

const Comissionamento = () => {
  const [isSwitchOn, setIsSwitchOn] = useState({});
  const [quizItems, setQuizItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDocumentacao, setSelectedDocumentacao] = useState(null);
  const [selectedSNet, setSelectedSNet] = useState(null);

  const toggleSwitch = (id) => {
    setIsSwitchOn((prevState) => ({
      ...prevState,
      [id]: !prevState[id],
    }));
  };

  useEffect(() => {
    const loadQuizData = async () => {
      try {
        const data = await fetchQuizImages();
        setQuizItems(data.items);
      } catch (error) {
        console.error('Erro ao buscar dados do quiz:', error);
      } finally {
        setLoading(false);
      }
    };

    loadQuizData();
  }, []);

  if (loading) {
    return <Text>Carregando...</Text>;
  }

  // Função para renderizar itens baseados no idPai
  const renderItems = (parentId) => {
    const parentItems = quizItems.filter(item => item.idPai === parentId);
    if (parentItems.length === 0) return null;

    return parentItems.map((item) => (
      <View key={item.id}>
        <Text style={styles.subtitle}>{item.pergunta}</Text>

        {/* Container para o ícone e o switch */}
        <View style={styles.switchIconContainer}>
          {/* Ícone para abrir a galeria */}
          <TouchableOpacity onPress={() => console.log('Abrir galeria')}>
            <Icon name="photo-library" size={30} color="blue" />
          </TouchableOpacity>

          {/* Botão switch para SIM ou NÃO */}
          <View style={styles.switchContainer}>
            <Text>{isSwitchOn[item.id] ? 'SIM' : 'NÃO'}</Text>
            <Switch
              trackColor={{ false: '#767577', true: colors.primary }}
              thumbColor={isSwitchOn[item.id] ? colors.secondary : '#f4f3f4'}
              onValueChange={() => toggleSwitch(item.id)}
              value={isSwitchOn[item.id] || false}
            />
          </View>
        </View>
      </View>
    ));
  };

  return (
    <View >

   
    <View  style={styles.itemContainer}>
      {/* Renderiza Documentações (id: 1) */}
      <Text style={styles.title}>{quizItems.find(item => item.id === 1)?.pergunta}</Text>
      {quizItems.filter(item => item.idPai === 1).map((item) => (
        <View key={item.id}>
          <Text style={styles.subtitle}>{item.pergunta}</Text>
          <Picker 
            selectedValue={selectedDocumentacao} 
            onValueChange={(itemValue) => setSelectedDocumentacao(itemValue)}
            style={styles.input}
          >
            <Picker.Item label="N/OK" value="N/OK" />
            <Picker.Item label="OK" value="OK" />
            <Picker.Item label="N/A" value="N/A" />
          </Picker>
        </View>
      ))}

      {/* Renderiza S-NET (id: 6) */}
      <Text style={styles.title}>{quizItems.find(item => item.id === 6)?.pergunta}</Text>
      {quizItems.filter(item => item.idPai === 6).map((item) => (
        <View key={item.id}>
          <Text style={styles.subtitle}>{item.pergunta}</Text>
          <Picker 
            selectedValue={selectedSNet} 
            onValueChange={(itemValue) => setSelectedSNet(itemValue)}
            style={styles.input}
          >
            <Picker.Item label="N/OK" value="N/OK" />
            <Picker.Item label="OK" value="OK" />
            <Picker.Item label="N/A" value="N/A" />
          </Picker>
        </View>
      ))}

      {/* Renderiza Títulos e Itens Dinâmicos */}
      {quizItems.filter(item => item.idPai === null && item.id !== 1 && item.id !== 6).map((parent) => (
        <View key={parent.id}>
          <Text style={styles.title}>{parent.pergunta}</Text>
          {renderItems(parent.id)}
        </View>
      ))}
    </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  itemContainer: {
    marginBottom: 20,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.secondary,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10, // Espaço entre o texto e o switch
  },
  switchIconContainer: {
    flexDirection: 'row',
    alignItems: 'center', // Alinha verticalmente os itens
    marginTop: 10,
    marginBottom: 20,
    justifyContent: 'space-around', // Opcional, para espaçar os itens
  },
});

export default Comissionamento;
