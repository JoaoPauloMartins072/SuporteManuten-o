import React, { useEffect, useState } from 'react';
import { View, Text, Button, TextInput, Switch, StyleSheet, Image } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { colors } from '../../assets/theme';
import { submitQuizResponse } from '../services/quizResponseService';
import ImageUploader from './ImageUploader';
import { QuizApiResponse, FormularioOrdemProps, PerguntaImagem, QuizResponseImage } from '../types/interfaces/FormularioInterfaces';
import { fetchQuizData, fetchQuizImageUrl, fetchSavedResponses } from '../services/quizService';



const FormularioOrdem: React.FC<FormularioOrdemProps> = ({ orderServiceId }) => {
  const [resultado, setResultado] = useState<QuizApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<number, { text: string; selected: string; approved: boolean; imagem?: File | Blob; imagens?: QuizResponseImage[]; }>>({});
  const [submittedItems, setSubmittedItems] = useState<number[]>([]); // Estado para controlar os itens enviados
  const [perguntaImagens, setPerguntaImagens] = useState<PerguntaImagem[]>([]); // Estado para controlar os itens enviados
  const [renderedImages, setRenderedImages] = useState<Record<number, string>>({}); // Armazena URLs das imagens


  useEffect(() => {
    const loadFormData = async () => {
      setLoading(true);
      try {
        const quizData = await fetchQuizData();
        setResultado(quizData || { items: [], resultado: '' });

        const savedResponses = await fetchSavedResponses(orderServiceId);

        const initialFormData = savedResponses?.reduce((acc: any, response: any) => {
          acc[response.quizId] = {
            text: response.observacao || '',
            selected: response.resposta || 'N/OK',
            approved: response.reprovacao || false,
            imagens: response.imagens || [],
          };
          return acc;
        }, {}) || {};

        // Pré-carregar URLs das imagens
        for (const response of savedResponses) {
          if (response.imagens && response.imagens.length > 0) {
            for (const image of response.imagens) {
              //console.log(`Carregando imagem antecipadamente para imageId: ${image.id}`);
              await fetchImage(image.id); // Precarrega URLs das imagens
            }
          }
        }

        setFormData(initialFormData);
      } catch (err) {
        console.error('Erro ao carregar perguntas:', err);
        setError('Erro ao carregar perguntas do formulário.');
      } finally {
        setLoading(false);
      }
    };


    loadFormData();
  }, [orderServiceId]);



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
    //console.log(`Imagem recebida para ID ${id}:`, imageFile);
    setPerguntaImagens((prevPerguntaImagens) => [
      ...prevPerguntaImagens,
      { idPergunta: id, imagem: imageFile }
    ]);
  };

  const fetchImage = async (imageId: string) => {
    try {
      //console.log(`Iniciando busca de imagem para imageId ${imageId}`);
      const imageUrl = await fetchQuizImageUrl(imageId);
      //console.log(`Atualizando estado de renderedImages para imageId ${imageId}`);
      setRenderedImages((prev) => ({ ...prev, [imageId]: imageUrl })); // Certifique-se de usar a chave correta
    } catch (error) {
      console.error(`Erro ao buscar imagem com ID ${imageId}:`, error);
    }
  };


  const handleSubmit = async (subItemId: number) => {
    const itemToSubmit = resultado?.items.find((item) => item.id === subItemId);

    // Filtrar as perguntas para obter imagens associadas ao subItemId
    const perguntas = perguntaImagens.filter((pergunta) => pergunta.idPergunta === subItemId);

    if (itemToSubmit) {
      const resposta = {
        orderServiceId: orderServiceId,
        quizId: itemToSubmit.id,
        response: formData[itemToSubmit.id]?.selected || 'N/OK',
        reprovacao: formData[itemToSubmit.id]?.approved || false,
        Arquivos: perguntas.map(pergunta => pergunta.imagem), // Adicionando imagens aqui
        observacao: formData[itemToSubmit.id]?.text || '',
      };

      //console.log('Respostas a serem enviadas:', resposta);
      try {
        await submitQuizResponse(
          resposta.orderServiceId,
          resposta.quizId,
          resposta.observacao,
          resposta.reprovacao,
          resposta.response, // Passando response
          resposta.Arquivos // Passando arquivos
        );
        setSubmittedItems((prevSubmittedItems) => [...prevSubmittedItems, subItemId]);
      } catch (error) {
        console.error('Erro ao enviar dados:', error);
      }
    }
  };


  if (loading) return <Text>Carregando dados...</Text>;
  if (!resultado || !resultado.items) return <Text>Erro ao carregar perguntas.</Text>;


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
                        selectedValue={formData[subItem.id]?.selected || 'N/OK'} // Mostra a resposta salva para o quizId
                        onValueChange={(value) => handleSelectChange(subItem.id, value)}
                        style={styles.input}
                      >
                        <Picker.Item label="N/OK" value="N/OK" />
                        <Picker.Item label="OK" value="OK" />
                        <Picker.Item label="N/A" value="N/A" />
                      </Picker>


                      {/* Text Area */}
                      <Text style={styles.label}>Comentário:</Text>
                      <TextInput
                        style={styles.textArea}
                        multiline
                        placeholder="Digite um comentário"
                        value={formData[subItem.id]?.text || ''} // Preenche com o comentário salvo
                        onChangeText={(value) => handleTextChange(subItem.id, value)}
                      />
                      {/* Campo para renderizar imagens associadas */}
                      {formData[subItem.id]?.imagens && formData[subItem.id]?.imagens.length > 0 && (
                        <View style={styles.imageContainer}>
                          {formData[subItem.id]?.imagens.map((image) => {
                            const imageUrl = renderedImages[image.id];
                            //console.log(`Tentando renderizar imagem para imageId ${image.id}:`, imageUrl);

                            if (!imageUrl) {
                              console.warn(`URL não encontrada para imageId ${image.id}`);
                              return null; // Não renderiza o componente até que a URL esteja disponível
                            }

                            return (
                              <Image
                                key={image.id}
                                source={{ uri: imageUrl }}
                                style={styles.image}
                              />
                            );
                          })}


                        </View>
                      )}

                      {/* Image Uploader */}
                      <ImageUploader onUpload={(image) => handleImageUpload(subItem.id, image)} />

                      {/* Switch */}
                      <View style={styles.switchContainer}>
                        <Text style={styles.switchLabel}>Reprovado:</Text>
                        <Switch
                          trackColor={{ false: '#ccc', true: colors.primary }}
                          thumbColor={formData[subItem.id]?.approved ? colors.secondary : '#f4f3f4'}
                          value={formData[subItem.id]?.approved || false} // Define o estado com base na resposta salva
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
  imageContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  image: {
    width: 100,
    height: 100,
    marginRight: 10,
    marginBottom: 10,
    borderRadius: 5,
  },
});

export default FormularioOrdem;
