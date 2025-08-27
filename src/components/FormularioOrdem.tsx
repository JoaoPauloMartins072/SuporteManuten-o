import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Switch, Alert, ScrollView } from 'react-native';
import Select from './Select';
import { colors } from '../../assets/theme';
import ImageUploader from './ImageUploader';
import OfflineResponseService from '../services/offlineResponseService';
import { submitQuizResponse } from '../services/quizResponseService';
import { useOfflineMode } from '../hooks/useOfflineMode';
import { useSmartCache, SyncState } from '../hooks/useSmartCache';
import { QuizApiResponse, FormularioOrdemProps, PerguntaImagem, QuizResponseImage } from '../types/interfaces/FormularioInterfaces';
import { fetchQuizData, fetchQuizImageUrl, fetchSavedResponses } from '../services/quizService';
import { useCacheSync } from '../context/CacheSyncContext';
import { logForm, logCache, logQueue, logError, logSuccess } from '../utils/logging/logger';

// Interface estendida para incluir dados do formulário
interface FormularioOrdemData extends QuizApiResponse {
  formData: Record<number, { text: string; selected: string; approved: boolean; imagem?: File | Blob; imagens?: QuizResponseImage[]; }>;
  perguntaImagens: PerguntaImagem[];
}

const FormularioOrdem: React.FC<FormularioOrdemProps> = ({ orderServiceId }) => {
  // Função para buscar imagens (movida para cima)
  const fetchImage = async (imageId: string) => {
    try {
      const imageUrl = await fetchQuizImageUrl(imageId);
      return imageUrl;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('FormularioOrdem', `Erro ao buscar imagem ${imageId}`, { error: errorMessage });
      return null;
    }
  };

  // Sistema de cache inteligente para dados do quiz
  const {
    data: resultado,
    isLoading: loading,
    error,
    syncState,
    loadData,
    updateCache,
    syncWithDatabase,
    saveData,
    refresh
  } = useSmartCache<FormularioOrdemData>(
    {
      key: `formulario_ordem_${orderServiceId}`,
      version: '1.0.0',
      ttl: 300000, // 5 minutos
      autoSync: false // Sincronização manual
    },
    // Função para buscar do banco
    async () => {
      logForm('carregando', 'formulario_ordem', { orderServiceId });
      const quizData = await fetchQuizData();
      const savedResponses = await fetchSavedResponses(orderServiceId);
      
      // Processar respostas salvas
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
      const fetchImagePromises: Promise<PerguntaImagem | null>[] = [];
      for (const response of savedResponses) {
        if (response.imagens && response.imagens.length > 0) {
          for (const image of response.imagens) {
            fetchImagePromises.push(
              fetchImage(image.id).then((imagemUrl) => 
                imagemUrl ? {
                  idPergunta: response.quizId,
                  imagemUri: imagemUrl,
                } : null
              )
            );
          }
        }
      }
      
      const perguntasImagensQuiz = (await Promise.all(fetchImagePromises))
        .filter((item): item is PerguntaImagem => item !== null);
      
      logForm('carregado', 'formulario_ordem', { 
        orderServiceId, 
        questionsCount: quizData.items?.length || 0,
        savedResponsesCount: savedResponses?.length || 0,
        imagesCount: perguntasImagensQuiz.length
      });
      
      return {
        ...quizData,
        formData: initialFormData,
        perguntaImagens: perguntasImagensQuiz
      };
    }
  );

  // Estados locais para formulário
  const [formData, setFormData] = useState<Record<number, { text: string; selected: string; approved: boolean; imagem?: File | Blob; imagens?: QuizResponseImage[]; }>>({});
  const [submittedItems, setSubmittedItems] = useState<number[]>([]);
  const [perguntaImagens, setPerguntaImagens] = useState<PerguntaImagem[]>([]);
  
  // Hook para modo offline
  const { saveOffline, isOnline, hasPendingItems } = useOfflineMode();
  
  // Hook para sincronização de cache
  const { addSyncListener, removeSyncListener, markAsPending, clearPending } = useCacheSync();
  
  // Sincronizar dados do cache quando carregados
  useEffect(() => {
    if (resultado) {
      logCache('dados_sincronizados', 'formulario_ordem', { 
        orderServiceId, 
        itemsCount: resultado.items?.length || 0 
      });
      setFormData(resultado.formData || {});
      setPerguntaImagens(resultado.perguntaImagens || []);
    }
  }, [resultado]);

  // Adicionar listener de sincronização
  useEffect(() => {
    const componentId = `FormularioOrdem_${orderServiceId}`;
    
    // Função de sincronização que será chamada pelo header
    const syncCallback = async () => {
      logForm('sincronização', 'formulario_ordem', { orderServiceId, trigger: 'header' });
      try {
        // Atualizar cache com dados do banco
        await refresh();
        logForm('sincronizado', 'formulario_ordem', { orderServiceId });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        logError('FormularioOrdem', 'Erro na sincronização', { orderServiceId, error: errorMessage });
      }
    };

    // Registrar listener
    addSyncListener(componentId, syncCallback);

    // Cleanup: remover listener quando componente for desmontado
    return () => {
      removeSyncListener(componentId);
    };
  }, [orderServiceId]); // Removidas dependências que causavam loops

  // Funções de manipulação do formulário
  const handleSwitchChange = (id: number, value: boolean) => {
    const newFormData = {
      ...formData,
      [id]: { ...formData[id], approved: value },
    };
    setFormData(newFormData);
    
    // Atualizar cache com dados modificados
    if (resultado) {
      updateCache({
        ...resultado,
        formData: newFormData
      });
      
      // Marcar como pendente para sincronização
      markAsPending(`FormularioOrdem_${orderServiceId}`);
    }
  };

  const handleTextChange = (id: number, value: string) => {
    const newFormData = {
      ...formData,
      [id]: { ...formData[id], text: value },
    };
    setFormData(newFormData);
    
    // Atualizar cache com dados modificados
    if (resultado) {
      updateCache({
        ...resultado,
        formData: newFormData
      });
      
      // Marcar como pendente para sincronização
      markAsPending(`FormularioOrdem_${orderServiceId}`);
    }
  };

  const handleSelectChange = (id: number, value: string) => {
    const newFormData = {
      ...formData,
      [id]: { ...formData[id], selected: value },
    };
    setFormData(newFormData);
    
    // Atualizar cache com dados modificados
    if (resultado) {
      updateCache({
        ...resultado,
        formData: newFormData
      });
      
      // Marcar como pendente para sincronização
      markAsPending(`FormularioOrdem_${orderServiceId}`);
    }
  };

  const handleImageUpload = (id: number, imagemUri: string) => {
    const newPerguntaImagens = [
      ...perguntaImagens,
      { idPergunta: id, imagemUri }
    ];
    setPerguntaImagens(newPerguntaImagens);
    
    // Atualizar cache com dados modificados
    if (resultado) {
      updateCache({
        ...resultado,
        perguntaImagens: newPerguntaImagens
      });
      
      // Marcar como pendente para sincronização
      markAsPending(`FormularioOrdem_${orderServiceId}`);
    }
  };

  const handleImageDelete = (id: number, imagemUri: string) => {
    const newPerguntaImagens = perguntaImagens.filter(
      (pergunta) => pergunta.imagemUri !== imagemUri && pergunta.idPergunta === id
    );
    setPerguntaImagens(newPerguntaImagens);
    
    // Atualizar cache com dados modificados
    if (resultado) {
      updateCache({
        ...resultado,
        perguntaImagens: newPerguntaImagens
      });
      
      // Marcar como pendente para sincronização
      markAsPending(`FormularioOrdem_${orderServiceId}`);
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

      logForm('enviando', 'formulario_ordem', { 
        orderServiceId, 
        questionId: itemToSubmit.id, 
        response: resposta.response,
        hasImages: resposta.ArquivosUri.length > 0
      });

      try {
        // Se estiver offline, salvar localmente
        if (!isOnline) {
          logForm('salvando_offline', 'formulario_ordem', {
            orderServiceId: resposta.orderServiceId,
            quizId: resposta.quizId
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
            logQueue('adicionado', `form_${resposta.orderServiceId}_${resposta.quizId}`, 'pendente');
            logSuccess('FormularioOrdem', 'Dados salvos offline', { orderServiceId, quizId: resposta.quizId });
            Alert.alert(
              'Salvo Offline',
              'Dados salvos localmente no cache. Serão sincronizados quando a conexão for restaurada.',
              [{ text: 'OK' }]
            );
          } else {
            logError('FormularioOrdem', 'Falha ao salvar offline', { orderServiceId, quizId: resposta.quizId });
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
        logSuccess('FormularioOrdem', 'Dados enviados online', { orderServiceId, quizId: resposta.quizId });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        logError('FormularioOrdem', 'Erro ao enviar dados', { orderServiceId, quizId: resposta.quizId, error: errorMessage });
        
        // Se falhou online, tentar salvar offline
        if (isOnline) {
          logForm('falha_online', 'formulario_ordem', {
            orderServiceId: resposta.orderServiceId,
            quizId: resposta.quizId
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
            logQueue('adicionado', `form_${resposta.orderServiceId}_${resposta.quizId}`, 'pendente');
            logSuccess('FormularioOrdem', 'Dados salvos offline após falha online', { orderServiceId, quizId: resposta.quizId });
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
