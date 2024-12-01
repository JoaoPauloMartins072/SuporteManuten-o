import React, { useEffect, useState } from 'react';
import { View, Text, Button, TextInput, Switch, StyleSheet, Image } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { colors } from '../../assets/theme';
import { fetchQuizResponses, submitQuizResponse } from '../services/quizResponseService';
import ImageUploader from './ImageUploader';
import { QuizApiResponse, FormularioOrdemProps, PerguntaImagem } from '../types/interfaces/FormularioInterfaces';
import { fetchQuizData } from '../services/quizService';

const FormularioOrdem: React.FC<FormularioOrdemProps> = ({ orderServiceId }) => {
  const [resultado, setResultado] = useState<QuizApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<number, { text: string; selected: string; approved: boolean; imagem?: File | Blob }>>({});
  const [submittedItems, setSubmittedItems] = useState<number[]>([]);
  const [perguntaImagens, setPerguntaImagens] = useState<PerguntaImagem[]>([]);

 
  useEffect(() => {
    const loadQuizData = async () => {
      try {
        console.log('Iniciando carregamento das perguntas...');
        const data: QuizApiResponse = await fetchQuizData();
        setResultado(data);
  
        console.log('Carregando todas as respostas...');
        const allResponses = await fetchQuizResponses(orderServiceId);
  
        const filteredResponses = allResponses.filter(
          (response) => response.orderServiceId === orderServiceId
        );
  
        console.log('Respostas filtradas pelo orderServiceId:', filteredResponses);
  
        const initialFormData = {};
        const initialPerguntaImagens = [];
  
        filteredResponses.forEach((response) => {
          const quizId = response.quizId;
          initialFormData[quizId] = {
            text: response.observacao || '',
            selected: response.resposta || 'N/OK',
            approved: response.reprovacao || false,
          };
  
          if (response.imagemUrl) {
            initialPerguntaImagens.push({
              idPergunta: quizId,
              imagem: { uri: response.imagemUrl },
            });
          }
        });
  
        setFormData(initialFormData);
        setPerguntaImagens(initialPerguntaImagens);
      } catch (err) {
        console.error('Erro ao carregar dados do quiz ou respostas:', err);
        setError('Erro ao carregar dados do quiz ou respostas.');
      } finally {
        setLoading(false);
      }
    };
  
    loadQuizData();
  }, [orderServiceId]); // Recarrega sempre que orderServiceId mudar
  
  



  const handleSwitchChange = (id: number, value: boolean) => {
    setFormData((prevData) => ({
      ...prevData,
      [id]: { ...prevData[id], approved: value },
    }));
  };

  const handleTextChange = (id: number, value: string) => {
    setFormData((prevData) => ({
      ...prevData,
      [id]: { ...prevData[id], text: value },
    }));
  };

  const handleSelectChange = (id: number, value: string) => {
    setFormData((prevData) => ({
      ...prevData,
      [id]: { ...prevData[id], selected: value },
    }));
  };

  const handleImageUpload = (id: number, imageFile: File | Blob) => {
    console.log(`Imagem recebida para ID ${id}:`, imageFile);
    setPerguntaImagens((prevPerguntaImagens) => [
      ...prevPerguntaImagens,
      { idPergunta: id, imagem: imageFile },
    ]);
  };

  const handleSubmit = async (subItemId: number) => {
    const itemToSubmit = resultado?.items.find((item) => item.id === subItemId);

    const perguntas = perguntaImagens.filter((pergunta) => pergunta.idPergunta === subItemId);

    if (itemToSubmit) {
      const resposta = {
        orderServiceId: orderServiceId,
        quizId: itemToSubmit.id,
        response: formData[itemToSubmit.id]?.selected || 'N/OK',
        reprovacao: formData[itemToSubmit.id]?.approved || false,
        Arquivos: perguntas.map((pergunta) => pergunta.imagem),
        observacao: formData[itemToSubmit.id]?.text || '',
      };

      try {
        await submitQuizResponse(
          resposta.orderServiceId,
          resposta.quizId,
          resposta.observacao,
          resposta.reprovacao,
          resposta.response,
          resposta.Arquivos
        );
        setSubmittedItems((prevSubmittedItems) => [...prevSubmittedItems, subItemId]);
      } catch (error) {
        console.error('Erro ao enviar dados:', error);
      }
    }
  };


  if (loading) return <Text>Carregando dados...</Text>;
  if (error) return <Text>{error}</Text>;

  return (
    <View style={styles.container}>
      {resultado && resultado.items && (
        <View>
          {resultado.items
            .filter((item) => item.idPai === null)
            .sort((a, b) => a.id - b.id)
            .map((titulo) => (
              <View key={titulo.id} style={styles.itemContainer}>
                <Text style={styles.itemTitulo}>{titulo.pergunta}</Text>

                {resultado.items
                  .filter((subItem) => subItem.idPai === titulo.id)
                  .sort((a, b) => a.id - b.id)
                  .map((subItem) => (
                    <View key={subItem.id} style={styles.subItemContainer}>
                      <Text style={styles.subItemTexto}>{subItem.pergunta}</Text>

                      {/* Select (Drop-down) */}
                      <Text style={styles.label}>Selecione uma opção:</Text>
                      <Picker
                        selectedValue={formData[subItem.id]?.selected || 'N/OK'}
                        onValueChange={(value) => handleSelectChange(subItem.id, value)}
                        style={styles.input}
                      >
                        <Picker.Item label="N/OK" value="N/OK" />
                        <Picker.Item label="OK" value="OK" />
                        <Picker.Item label="N/A" value="N/A" />
                      </Picker>

                      {/* Text Area */}
                      <TextInput
                        style={styles.textArea}
                        multiline
                        placeholder="Digite um comentário"
                        value={formData[subItem.id]?.text || ''}
                        onChangeText={(value) => handleTextChange(subItem.id, value)}
                      />

                      {/* ImageUploader */}
                      <ImageUploader onUpload={(image) => handleImageUpload(subItem.id, image)} />

                      {/* Switch */}
                      <View style={styles.switchContainer}>
                        <Text style={styles.switchLabel}>Reprovado:</Text>
                        <Switch
                          trackColor={{ false: '#ccc', true: colors.primary }}
                          thumbColor={formData[subItem.id]?.approved ? colors.secondary : '#f4f3f4'}
                          value={formData[subItem.id]?.approved || false}
                          onValueChange={(value) => handleSwitchChange(subItem.id, value)}
                        />
                      </View>

                      {/* Botão de Enviar */}
                      <Button
                        title="Enviar"
                        onPress={() => handleSubmit(subItem.id)}
                        color={colors.primary}
                        disabled={submittedItems.includes(subItem.id)} // Desativa o botão se já foi enviado
                      />

                      {/* Mensagem de sucesso ao enviar */}
                      {submittedItems.includes(subItem.id) && (
                        <View style={styles.enviado}>
                          <Text style={styles.enviadoText}>Item enviado com sucesso!</Text>
                        </View>
                      )}
                    </View>
                  ))}
              </View>
            ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 10,
    paddingTop: 0,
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
  itemTitulo: {
    fontWeight: 'bold',
    fontSize: 20,
    color: colors.secondary,
    marginBottom: 10,
  },
  subItemContainer: {
    marginLeft: 10,
    marginTop: 10,
  },
  subItemTexto: {
    fontSize: 16,
    color: colors.secondary,
    fontWeight: 'bold',
  },
  label: {
    fontSize: 14,
    color: '#333',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    height: 80,
    marginBottom: 10,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  switchLabel: {
    fontSize: 16,
    color: '#333',
    marginRight: 10,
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
});

export default FormularioOrdem;
