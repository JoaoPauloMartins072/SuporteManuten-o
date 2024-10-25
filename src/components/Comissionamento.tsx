import React, { useEffect, useState } from 'react';
import { View, Button, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../../assets/theme';
import { enviarRespostasComissionamento, fetchQuizImages } from '../services/buscarOs';
import ImageUploader from './ImageUploader';

interface ComissionamentoProps {
  orderServiceId: number;
}

const Comissionamento: React.FC<ComissionamentoProps> = ({ orderServiceId }) => {
  const [quizItems, setQuizItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDocumentacao, setSelectedDocumentacao] = useState({});
  const [selectedSNet, setSelectedSNet] = useState({});
  const [formData, setFormData] = useState({});
  const [saveStatus, setSaveStatus] = useState({});



  useEffect(() => {
    const loadQuizData = async () => {
      try {
        const data = await fetchQuizImages();
        setQuizItems(data.items);

        const savedData = JSON.parse(localStorage.getItem('formData'));
        if (savedData) {
          setFormData(savedData);
        }
      } catch (error) {
        console.error('Erro ao buscar dados do quiz:', error);
      } finally {
        setLoading(false);
      }
    };

    loadQuizData();
  }, []);

  const handleSectionSubmit = () => {
    const respostas = quizItems.map((item) => ({
      id: item.id,
      pergunta: item.pergunta,
      comentario: formData[item.id]?.comentario || '',
      documentacao: selectedDocumentacao[item.id] !== undefined ? selectedDocumentacao[item.id] : false,
      sNet: selectedSNet[item.id] !== undefined ? selectedSNet[item.id] : false,
      orderServiceId,
    }));

    enviarRespostasComissionamento(orderServiceId, respostas)
      .then(() => {
        console.log('Respostas enviadas com sucesso');
      })
      .catch((error) => {
        console.error('Erro ao enviar respostas:', error);
      });
  };

  const handleSave = (parentId: number) => {
    const savedData = {
      ...formData,
      ...quizItems
        .filter(item => item.idPai === parentId)
        .reduce((acc, item) => ({
          ...acc,
          [item.id]: {
            comentario: formData[item.id]?.comentario || '',
          },
        }), {}),
    };

    localStorage.setItem('formData', JSON.stringify(savedData));
    setFormData(savedData);
    setSaveStatus((prev) => ({ ...prev, [parentId]: true }));

    setTimeout(() => {
      setSaveStatus((prev) => ({ ...prev, [parentId]: false }));
    }, 2000);
  };

  const handleImageUpload = (image: any) => {
    console.log('Imagem enviada:', image);
  };

  if (loading) {
    return <Text>Carregando...</Text>;
  }

  const renderItems = (parentId: number) => {
    const parentItems = quizItems.filter(item => item.idPai === parentId);
    if (parentItems.length === 0) return null;

    return parentItems.map((item) => (
      <View key={item.id} style={styles.item}>
        <Text style={styles.subtitle}>{item.pergunta}</Text>
        <TextInput
          style={styles.input}
          placeholder="Digite a justificativa por não haver foto"
          onChangeText={(text) => setFormData((prevState) => ({
            ...prevState,
            [item.id]: { comentario: text },
          }))}
          value={formData[item.id]?.comentario}
        />
        <ImageUploader onUpload={handleImageUpload} />
      </View>
    ));
  };

  return (
    <View style={styles.container}>
      <View style={styles.itemContainer}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{quizItems.find(item => item.id === 1)?.pergunta}</Text>
          <TouchableOpacity onPress={() => handleSave(1)}>
            <Icon name="save" size={20} color={saveStatus[1] ? colors.success : colors.secondary} />
          </TouchableOpacity>
        </View>
        {quizItems.filter(item => item.idPai === 1).map((item) => (
          <View key={item.id} style={styles.item}>
            <Text style={styles.subtitle}>{item.pergunta}</Text>
            <Picker
              selectedValue={selectedDocumentacao[item.id] || 'N/OK'} // Valor inicial a ser exibido
              onValueChange={(itemValue) => setSelectedDocumentacao((prevState) => ({
                ...prevState,
                [item.id]: itemValue // Atualizando o estado com o valor selecionado
              }))}
              style={styles.input}
            >
              <Picker.Item label="N/OK" value="N/OK" />
              <Picker.Item label="OK" value="OK" />
            </Picker>

          </View>
        ))}
      </View>

      <View style={styles.itemContainer}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{quizItems.find(item => item.id === 6)?.pergunta}</Text>
          <TouchableOpacity onPress={() => handleSave(6)}>
            <Icon name="save" size={20} color={saveStatus[6] ? colors.success : colors.secondary} />
          </TouchableOpacity>
        </View>
        {quizItems.filter(item => item.idPai === 6).map((item) => (
          <View key={item.id} style={styles.item}>
            <Text style={styles.subtitle}>{item.pergunta}</Text>
            <Picker
              selectedValue={selectedDocumentacao[item.id] || 'N/OK'} // Valor inicial a ser exibido
              onValueChange={(itemValue) => setSelectedDocumentacao((prevState) => ({
                ...prevState,
                [item.id]: itemValue // Atualizando o estado com o valor selecionado
              }))}
              style={styles.input}
            >
              <Picker.Item label="N/OK" value="N/OK" />
              <Picker.Item label="OK" value="OK" />
            </Picker>

          </View>
        ))}
        <View style={styles.submitButtonContainer}>
          <Button title="Enviar Respostas" onPress={handleSectionSubmit} color={colors.primary} />
        </View>
      </View>

          {/* Este componente foi retirado e passado para o Procedimento.tsx */}

      {/* <View style={styles.itemContainer}>
        {quizItems.filter(item => item.idPai === null && item.id !== 1 && item.id !== 6).map((parent) => (
          <View key={parent.id} style={styles.parentContainer}>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>{parent.pergunta}</Text>
              <TouchableOpacity onPress={() => handleSave(parent.id)}>
                <Icon name="save" size={20} color={saveStatus[parent.id] ? colors.success : colors.secondary} />
              </TouchableOpacity>
            </View>
            {renderItems(parent.id)}
            <View style={styles.submitButtonContainer}>
              <Button title={`Enviar ${parent.pergunta}`} onPress={() => handleSectionSubmit(parent.id)} color={colors.primary} />
            </View>
          </View>
        ))}
      </View> */}
      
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
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.secondary,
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
  submitButtonContainer: {
    marginTop: 10,
  },
  parentContainer: {
    marginBottom: 15,
  },
  item: {
    marginBottom: 15,
  },
});

export default Comissionamento;
