import React, { useEffect, useState } from 'react';
import { View, Button, Text, Switch, TouchableOpacity, StyleSheet } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../../assets/theme';
import { fetchQuizImages } from '../services/buscarOs';
import ImageUploader from './ImageUploader';

const Comissionamento = () => {
  const [isSwitchOn, setIsSwitchOn] = useState({});
  const [quizItems, setQuizItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDocumentacao, setSelectedDocumentacao] = useState({});
  const [selectedSNet, setSelectedSNet] = useState({});
  const [formData, setFormData] = useState<Record<number, { text: string; selected: string; approved: boolean; imageUrl?: string }>>({});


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

  const handleSubmit = () => {
    // Coleta de todas as respostas do formulário
    const respostas = quizItems.map((item) => ({
      id: item.id,
      pergunta: item.pergunta,
      resposta: isSwitchOn[item.id] ? 'SIM' : 'NÃO', // Coleta do estado do Switch
      documentacao: selectedDocumentacao[item.id] || '', // Coleta da resposta da Picker de Documentação
      sNet: selectedSNet[item.id] || '', // Coleta da resposta da Picker de S-NET
    }));

    console.log('Respostas enviadas:', respostas);
  };

  const handleImageUpload = () => {
   
  };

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
          {/* <TouchableOpacity onPress={() => console.log('Abrir galeria')}>
            <Icon name="photo-library" size={30} color="blue" />
          </TouchableOpacity> */}
          <ImageUploader onUpload={(imageUrl) => handleImageUpload()} />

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
    <View style={styles.container}>
      <View style={styles.itemContainer}>
        {/* Renderiza Documentações (id: 1) */}
        <Text style={styles.title}>{quizItems.find(item => item.id === 1)?.pergunta}</Text>
        {quizItems.filter(item => item.idPai === 1).map((item) => (
          <View key={item.id}>
            <Text style={styles.subtitle}>{item.pergunta}</Text>
            <Picker
              selectedValue={selectedDocumentacao[item.id]}
              onValueChange={(itemValue) => setSelectedDocumentacao((prevState) => ({
                ...prevState,
                [item.id]: itemValue,
              }))}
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
              selectedValue={selectedSNet[item.id]}
              onValueChange={(itemValue) => setSelectedSNet((prevState) => ({
                ...prevState,
                [item.id]: itemValue,
              }))}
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
      <Button title="Enviar" onPress={handleSubmit} color={colors.primary} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f5f5f5',
    padding: 10,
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
