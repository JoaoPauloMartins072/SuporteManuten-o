import React, { useEffect, useState } from 'react';
import { View, Button, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../../assets/theme';
import { ComissionamentoProps } from '../types/interfaces/ComissionamentoPropsInterfaces';
import { fetchQuizImages, fetchSavedResponses } from '../services/quizService';
import { enviarRespostasComissionamento, fetchComissionamentoResponses } from '../services/responseService';

const Comissionamento: React.FC<ComissionamentoProps> = ({ orderServiceId }) => {
  const [quizItems, setQuizItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDocumentacao, setSelectedDocumentacao] = useState({});
  const [selectedSNet, setSelectedSNet] = useState({});
  const [formData, setFormData] = useState({});
  const [saveStatus, setSaveStatus] = useState({});
  const [submittedItems, setSubmittedItems] = useState<number[]>([]); // Estado para controlar os itens enviados

  useEffect(() => {
    const loadQuizData = async () => {
      setLoading(true);
      try {
        // Buscar perguntas
        const quizData = await fetchQuizImages();
        setQuizItems(quizData.items || []);
  
        // Tentar carregar respostas salvas
        try {
          const savedResponses = await fetchComissionamentoResponses(orderServiceId);
  
          // Mapear respostas salvas ao estado formData
          const initialFormData = savedResponses.reduce((acc: any, response: any) => {
            acc[response.quizId] = {
              comentario: response.observacao || '',
              documentacao: response.documentacao || 'N/OK',
              sNet: response.sNet || 'N/OK',
            };
            return acc;
          }, {});
  
          setFormData(initialFormData);
        } catch (error) {
          console.warn('Nenhuma resposta salva encontrada ou erro ao buscar:', error);
          // Manter o estado de formData vazio para evitar erros
          setFormData({});
        }
      } catch (error) {
        console.error('Erro ao carregar perguntas do Comissionamento:', error);
      } finally {
        setLoading(false);
      }
    };
  
    loadQuizData();
  }, [orderServiceId]);
  
  

const handleSectionSubmit = async (parentId: number) => {
  const respostas = quizItems
    .filter((item) => item.idPai === parentId)
    .map((item) => ({
      id: item.id,
      pergunta: item.pergunta,
      comentario: formData[item.id]?.comentario || '',
      documentacao: formData[item.id]?.documentacao || 'N/OK',
      sNet: formData[item.id]?.sNet || 'N/OK',
      orderServiceId,
    }));

  try {
    await enviarRespostasComissionamento(orderServiceId, respostas);
    console.log('Respostas do Comissionamento enviadas com sucesso');
    setSubmittedItems((prev) => [...prev, parentId]);
  } catch (error) {
    console.error('Erro ao enviar respostas do Comissionamento:', error);
  }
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

  if (loading) return <Text>Carregando...</Text>;
if (!quizItems || quizItems.length === 0) return <Text>Nenhuma pergunta encontrada.</Text>;


  return (
    <View style={styles.container}>
      {/* Picker para Documentações */}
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
  selectedValue={formData[item.id]?.documentacao || 'N/OK'}
  onValueChange={(itemValue) =>
    setFormData((prevState) => ({
      ...prevState,
      [item.id]: {
        ...(prevState[item.id] || {}),
        documentacao: itemValue,
      },
    }))
  }
  style={styles.input}
>
  <Picker.Item label="N/OK" value="N/OK" />
  <Picker.Item label="OK" value="OK" />
</Picker>

          </View>
        ))}
      </View>

      {/* Picker para S-Net */}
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
              selectedValue={selectedSNet[item.id] || 'N/OK'}
              onValueChange={(itemValue) => setSelectedSNet((prevState) => ({
                ...prevState,
                [item.id]: itemValue
              }))}
              style={styles.input}
            >
              <Picker.Item label="N/OK" value="N/OK" />
              <Picker.Item label="OK" value="OK" />
            </Picker>
          </View>
        ))}
        <View style={styles.submitButtonContainer}>
          <Button
            title="Enviar Respostas"
            onPress={() => handleSectionSubmit(6)} // Adicionando a lógica para enviar
            color={colors.primary}
            disabled={submittedItems.includes(6)} // Desativa o botão se já foi enviado
          />
          {submittedItems.includes(6) && (
            <View style={styles.enviado}>
              <Text style={styles.enviadoText}>Respostas enviadas com sucesso!</Text>
            </View>
          )}
        </View>
      </View>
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
  enviado: {
    backgroundColor: '#d9ffd9', // Fundo verde claro para itens enviados
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
  },
  enviadoText: {
    color: '#4caf50', // Texto verde para sucesso
    fontWeight: 'bold',
  },
  parentContainer: {
    marginBottom: 15,
  },
  item: {
    marginBottom: 15,
  },
});

export default Comissionamento;
