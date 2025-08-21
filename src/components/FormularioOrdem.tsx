import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Switch, Alert, ScrollView } from 'react-native';
import Select from './Select';
import { colors } from '../../assets/theme';
import ImageUploader from './ImageUploader';
import OfflineResponseService from '../services/offlineResponseService';
import { submitQuizResponse } from '../services/quizResponseService';
import { useOfflineMode } from '../hooks/useOfflineMode';
import { QuizApiResponse, FormularioOrdemProps, PerguntaImagem, QuizResponseImage } from '../types/interfaces/FormularioInterfaces';
import { fetchQuizData, fetchQuizImageUrl, fetchSavedResponses } from '../services/quizService';

const FormularioOrdem: React.FC<FormularioOrdemProps> = ({ orderServiceId }) => {
  const [resultado, setResultado] = useState<QuizApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<number, { text: string; selected: string; approved: boolean; imagem?: File | Blob; imagens?: QuizResponseImage[]; }>>({});
  const [submittedItems, setSubmittedItems] = useState<number[]>([]); // Estado para controlar os itens enviados
  const [perguntaImagens, setPerguntaImagens] = useState<PerguntaImagem[]>([]); // Estado para controlar os itens enviados
  
  // Hook para modo offline
  const { saveOffline, isOnline, hasPendingItems } = useOfflineMode();

  const loadFormData = async () => {
    setLoading(true);
    try {
      const quizData = await fetchQuizData();
      setResultado(quizData || { items: [], resultado: '' });
  
      const savedResponses = await fetchSavedResponses(orderServiceId);
      console.log("Respostas salvas (incluindo imagens):", savedResponses);

      const initialFormData = savedResponses?.reduce((acc: any, response: any) => {
        acc[response.quizId] = {
          text: response.observacao || '',
          selected: response.resposta || 'N/OK',
          approved: response.reprovacao || false,
          imagens: response.imagens || [],
        };
        return acc;
      }, {}) || {};
  
      const fetchImagePromises: Promise<PerguntaImagem>[] = [];
  
      // Pré-carregar URLs das imagens
      for (const response of savedResponses) {
        if (response.imagens && response.imagens.length > 0) {
          for (const image of response.imagens) {
            // Acumula as promessas de fetchImage
            console.log("Carregando imagem com ID:", image.id);
            fetchImagePromises.push(
              fetchImage(image.id).then((imagemUrl) => ({
                idPergunta: response.quizId,
                imagemUri: imagemUrl,
              }))
            );
          }
        }
      }
  
      // Aguarda todas as promessas concluírem
      const perguntasImagensQuiz = await Promise.all(fetchImagePromises);
  
      setPerguntaImagens(perguntasImagensQuiz);
      setFormData(initialFormData);
      console.log("URLs das imagens carregadas:", perguntasImagensQuiz);

    } catch (err) {
      console.error('Erro ao carregar perguntas:', err);
      setError('Erro ao carregar perguntas do formulário.');
    } finally {
      setLoading(false);
    }
  };
  

  useEffect(() => {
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

  const handleImageUpload = (id: number, imagemUri: string) => {

    setPerguntaImagens((prevPerguntaImagens) => [
      ...prevPerguntaImagens,
      { idPergunta: id, imagemUri }
    ]);
  };

  const handleImageDelete = (id: number, imagemUri: string) => {
    setPerguntaImagens((prevPerguntaImagens) => prevPerguntaImagens.filter((pergunta) => pergunta.imagemUri !== imagemUri && pergunta.idPergunta == id));
  }

  const fetchImage = async (imageId: string) => {
    try {
      const imageUrl = await fetchQuizImageUrl(imageId);
      return imageUrl;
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
        ArquivosUri: perguntas.map(pergunta => pergunta.imagemUri), // Adicionando imagens aqui
        observacao: formData[itemToSubmit.id]?.text || '',
      };

      try {
        // Se estiver offline, salvar localmente
        if (!isOnline) {
          console.log('📱 [FormularioOrdem] Modo offline detectado, salvando no cache...', {
            orderServiceId: resposta.orderServiceId,
            quizId: resposta.quizId,
            timestamp: new Date().toISOString()
          });

          // ✅ SALVAR NO CACHE OFFLINE primeiro
          await OfflineResponseService.saveResponse({
            orderServiceId: resposta.orderServiceId,
            quizId: resposta.quizId,
            resposta: resposta.response,
            reprovacao: resposta.reprovacao,
            observacao: resposta.observacao,
            imagens: resposta.ArquivosUri
              .filter((uri): uri is string => typeof uri === 'string')
              .map(uri => ({ id: Date.now().toString(), uri }))
          });

          // ✅ SALVAR NO SISTEMA OFFLINE também (para sincronização futura)
          const success = await saveOffline(
            resposta.orderServiceId,
            resposta.quizId,
            resposta.response,
            resposta.reprovacao,
            resposta.observacao,
            resposta.ArquivosUri.filter((uri): uri is string => typeof uri === 'string')
          );

          if (success) {
            setSubmittedItems((prevSubmittedItems) => [...prevSubmittedItems, subItemId]);
            Alert.alert(
              'Salvo Offline',
              'Dados salvos localmente no cache. Serão sincronizados quando a conexão for restaurada.',
              [{ text: 'OK' }]
            );
          } else {
            Alert.alert('Erro', 'Falha ao salvar dados offline.');
          }
          return;
        }

        // Se estiver online, tentar enviar normalmente
        await submitQuizResponse(
          resposta.orderServiceId,
          resposta.quizId,
          resposta.observacao,
          resposta.reprovacao,
          resposta.response,
          resposta.ArquivosUri.filter((uri): uri is string => typeof uri === 'string')
        );
        setSubmittedItems((prevSubmittedItems) => [...prevSubmittedItems, subItemId]);
      } catch (error) {
        console.error('Erro ao enviar dados:', error);
        
        // Se falhou online, tentar salvar offline
        if (isOnline) {
          console.log('⚠️ [FormularioOrdem] Falha online, salvando no cache offline...', {
            orderServiceId: resposta.orderServiceId,
            quizId: resposta.quizId,
            timestamp: new Date().toISOString()
          });

          Alert.alert(
            'Falha na Conexão',
            'Tentando salvar dados offline...',
            [{ text: 'OK' }]
          );

          // ✅ SALVAR NO CACHE OFFLINE primeiro
          await OfflineResponseService.saveResponse({
            orderServiceId: resposta.orderServiceId,
            quizId: resposta.quizId,
            resposta: resposta.response,
            reprovacao: resposta.reprovacao,
            observacao: resposta.observacao,
            imagens: resposta.ArquivosUri
              .filter((uri): uri is string => typeof uri === 'string')
              .map(uri => ({ id: Date.now().toString(), uri }))
          });

          const success = await saveOffline(
            resposta.orderServiceId,
            resposta.quizId,
            resposta.response,
            resposta.reprovacao,
            resposta.observacao,
            resposta.ArquivosUri.filter((uri): uri is string => typeof uri === 'string')
          );

          if (success) {
            setSubmittedItems((prevSubmittedItems) => [...prevSubmittedItems, subItemId]);
            Alert.alert(
              'Salvo Offline',
              'Dados salvos localmente no cache devido à falha na conexão.',
              [{ text: 'OK' }]
            );
          }
        }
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
                      <Select
                        value={formData[subItem.id]?.selected || null}
                        onChange={(value) => handleSelectChange(subItem.id, String(value))}
                        options={[
                          { label: 'N/OK', value: 'N/OK' },
                          { label: 'OK', value: 'OK' },
                          { label: 'N/A', value: 'N/A' }
                        ]}
                        placeholder="Selecione uma opção"
                      />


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
                      
                      {/* Image Uploader */}
                      <ImageUploader 
                        imagensUris={perguntaImagens.filter((pergunta) => pergunta.idPergunta === subItem.id).map((pergunta) => pergunta.imagemUri || '')}
                        onUpload={(imageUri: string) => handleImageUpload(subItem.id, imageUri)} 
                        onDelete={(imageUri: string) => handleImageDelete(subItem.id, imageUri)}/>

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
                      <TouchableOpacity
                        style={styles.submitButton}
                        onPress={() => handleSubmit(subItem.id)}
                        disabled={submittedItems.includes(subItem.id)}
                      >
                        <Text style={styles.submitButtonText}>
                          {submittedItems.includes(subItem.id) ? 'Enviado' : 'Enviar'}
                        </Text>
                      </TouchableOpacity>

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
    backgroundColor: '#fff', // Mudança: fundo branco único para eliminar camadas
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
  submitButton: {
    backgroundColor: '#d7711e',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default FormularioOrdem;
