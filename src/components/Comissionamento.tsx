import React, { useEffect, useState } from 'react';
import { View, Button, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../../assets/theme';
import { ComissionamentoProps } from '../types/interfaces/ComissionamentoPropsInterfaces';
import { fetchComissionamentoResponses, enviarRespostasComissionamento } from '../services/responseService';
import { fetchQuizImages } from '../services/quizService';

const Comissionamento: React.FC<ComissionamentoProps> = ({ orderServiceId }) => {
  const [quizItems, setQuizItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({});
  const [saveStatus, setSaveStatus] = useState({});
  const [submittedItems, setSubmittedItems] = useState<number[]>([]); // Estado para controlar os itens enviados

  useEffect(() => {
    const loadQuizData = async () => {
      setLoading(true);
      try {
        // Carrega os dados das perguntas
        const quizData = await fetchQuizImages();
        setQuizItems(quizData.items || []);

        // Carrega as respostas do backend
        const savedResponses = await fetchComissionamentoResponses(orderServiceId);

        // Atualiza o formData com as respostas recebidas, garantindo que seja no formato correto
        setFormData(savedResponses);

        //console.log('formData inicializado com dados do backend:', savedResponses);
      } catch (error) {
        console.error("Erro ao carregar dados do Comissionamento:", error);
      } finally {
        setLoading(false);
      }
    };

    loadQuizData();
  }, [orderServiceId]);



  const handleValueChange = (itemId: number, value: string) => {
    //console.log(`Picker alterado - itemId: ${itemId}, novo valor: ${value}`);

    setFormData((prevData) => ({
      ...prevData,
      [itemId]: value, // Salva diretamente o valor como string
    }));
  };

  

  const handleSectionSubmit = async (parentId: number) => {
    try {
      // Dados formatados diretamente do formData
      const dadosFormatados = {
        ordemServicoId: orderServiceId,
        ordemAssinada: formData[2] === "OK", // Mapear IDs para os campos
        checkListPreenchido: formData[4] === "OK",
        documentoFoto: formData[5] === "OK",
        instalacaoReportPadrao: formData[3] === "OK",
        testeFuncionamento: formData[8] === "OK",
        testeRun: formData[7] === "OK",
      };

      //console.log('Dados formatados para envio:', dadosFormatados);

      // Chamada ao serviço para enviar os dados
      await enviarRespostasComissionamento(orderServiceId, dadosFormatados);

      console.log('Respostas enviadas com sucesso!');
      setSubmittedItems((prev) => [...prev, parentId]); // Marca a seção como enviada
    } catch (error) {
      console.error('Erro ao enviar respostas do Comissionamento:', error);
    }
  };



  if (loading) return <Text>Carregando...</Text>;

  if (!quizItems || quizItems.length === 0) return <Text>Nenhuma pergunta encontrada.</Text>;

  return (
    <View style={styles.container}>
      {/* Picker para Documentações */}
      <View style={styles.itemContainer}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{quizItems.find(item => item.id === 1)?.pergunta}</Text>
          <TouchableOpacity onPress={() => handleSectionSubmit(1)}>
            <Icon name="save" size={20} color={saveStatus[1] ? colors.success : colors.secondary} />
          </TouchableOpacity>
        </View>
        {quizItems.filter(item => item.idPai === 1).map((item) => (
          <View key={item.id}>
            <Text style={styles.subtitle}>{item.pergunta}</Text>
            <Picker
              selectedValue={formData[item.id] || ''} // Usa '' se não houver valor, mostrando "Selecione..."
              onValueChange={(itemValue) => handleValueChange(item.id, itemValue)} // Atualiza o valor diretamente
              style={{ height: 50, width: '100%', borderWidth: 1, borderColor: '#ccc',
                color: 'black'}}
            >
              <Picker.Item label="Selecione..." value="" />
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
          <TouchableOpacity onPress={() => handleSectionSubmit(6)}>
            <Icon name="save" size={20} color={saveStatus[6] ? colors.success : colors.secondary} />
          </TouchableOpacity>
        </View>
        {quizItems.filter(item => item.idPai === 6).map((item) => (
          <View key={item.id}>
            <Text style={styles.subtitle}>{item.pergunta}</Text>
            <Picker
              selectedValue={formData[item.id] || ''} // Usa '' se não houver valor, mostrando "Selecione..."
              onValueChange={(itemValue) => handleValueChange(item.id, itemValue)} // Atualiza o valor diretamente
              style={{ height: 50, width: '100%', borderWidth: 1, borderColor: '#ccc',
                color: 'black' }}
            >
              <Picker.Item label="Selecione..." value="" />
              <Picker.Item label="N/OK" value="N/OK" />
              <Picker.Item label="OK" value="OK" />
            </Picker>




          </View>
        ))}
        <View style={styles.submitButtonContainer}>
          <Button
            title="Enviar Respostas"
            onPress={() => handleSectionSubmit(6)}
            color={colors.primary}
            disabled={submittedItems.includes(6)}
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
    backgroundColor: '#d9ffd9',
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
  },
  enviadoText: {
    color: '#4caf50',
    fontWeight: 'bold',
  },
});

export default Comissionamento;
