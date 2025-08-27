// Versão Antiga do Componente Procedimento

import React, { useEffect, useState } from 'react';
import { View, Text, Button, TextInput, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { colors } from '../../assets/theme';
import ImageUploader from './ImageUploader';
import { ProcedimentoProps, QuizImageItem, PerguntaImagem } from '../types/interfaces/ProcedimentoInterfaces';
import { Response } from '../types/interfaces/ResponseInterface';
import { enviarRespostasQuiz, fetchQuizResponsesProcedimento } from '../services/responseService';
import { fetchQuizImages, fetchQuizImageUrl } from '../services/quizService';
import { useOfflineMode } from '../hooks/useOfflineMode';
import OfflineResponseService from '../services/offlineResponseService';
import { useSmartCache } from '../hooks/useSmartCache';
import { useCacheSync } from '../context/CacheSyncContext';
import { logForm, logCache, logQueue, logError, logSuccess } from '../utils/logging/logger';

// Interface para dados do cache
interface ProcedimentoData {
  items: QuizImageItem[];
  formData: Record<number, { comentario?: string; imagens?: string[] }>;
  perguntaImagens: PerguntaImagem[];
}

const Procedimento: React.FC<ProcedimentoProps> = ({ orderServiceId }) => {
  // Sistema de cache inteligente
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
  } = useSmartCache<ProcedimentoData>(
    {
      key: `procedimento_${orderServiceId}`,
      version: '1.0.0',
      ttl: 300000, // 5 minutos
      autoSync: false // Sincronização manual
    },
    // Função para buscar do banco
    async () => {
      logForm('carregando', 'procedimento', { orderServiceId });
      
      try {
        // Carrega os dados das perguntas
        const data = await fetchQuizImages();
        const items = data.items || [];

        // Buscar respostas previamente enviadas
        const responses: Response[] = await fetchQuizResponsesProcedimento(orderServiceId);

        // Salvar no cache offline automaticamente
        logCache('salvando', 'procedimento_respostas', { 
          orderServiceId, 
          responsesCount: responses.length 
        });
        await OfflineResponseService.saveResponses(orderServiceId, responses);

        // Formatar respostas
        const formData = responses.reduce<Record<number, { comentario?: string; imagens?: string[] }>>(
          (acc, response: Response) => {
            acc[response.quizReportId] = {
              comentario: response.observacao || undefined,
              imagens: response.imagens?.map((img) => String(img.id)) || [],
            };
            return acc;
          },
          {}
        );

        // Pré-carregar URLs das imagens
        const fetchImagePromises: Promise<PerguntaImagem>[] = responses.flatMap((response: Response) =>
          response.imagens?.map(async (image) => {
            try {
              const imagemUri = await fetchQuizImageUrl(String(image.id));
              return { idPergunta: response.quizReportId, imagemUri };
            } catch (error) {
              const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
              logError('Procedimento', `Erro ao carregar imagem ${image.id}`, { error: errorMessage });
              return { idPergunta: response.quizReportId, imagemUri: '' };
            }
          }) || []
        );

        const perguntaImagens = await Promise.all(fetchImagePromises);

        logForm('carregado', 'procedimento', { 
          orderServiceId, 
          questionsCount: items.length,
          responsesCount: responses.length,
          imagesCount: perguntaImagens.length
        });

        return {
          items,
          formData,
          perguntaImagens
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        logError('Procedimento', 'Erro ao carregar dados online', { orderServiceId, error: errorMessage });

        // Se falhar online, carrega do cache offline
        logCache('carregando_offline', 'procedimento', { orderServiceId });
        const cachedResponses = await OfflineResponseService.getResponses(orderServiceId);
        
        if (cachedResponses) {
          logCache('encontrado_offline', 'procedimento', { 
            orderServiceId, 
            responsesCount: cachedResponses.length 
          });
          
          // Converter formato do cache
          const formData = cachedResponses.reduce<Record<number, { comentario?: string; imagens?: string[] }>>(
            (acc, response) => {
              acc[response.quizId] = {
                comentario: response.observacao || undefined,
                imagens: response.imagens?.map((img) => String(img.id)) || [],
              };
              return acc;
            },
            {}
          );

          // Buscar dados do quiz do cache offline
          const data = await fetchQuizImages();
          const items = data.items || [];

          return {
            items,
            formData,
            perguntaImagens: []
          };
        } else {
          logCache('nada_encontrado', 'procedimento', { orderServiceId });
          return {
            items: [],
            formData: {},
            perguntaImagens: []
          };
        }
      }
    }
  );

  // Estados locais para formulário
  const [formData, setFormData] = useState<Record<number, { comentario?: string; imagens?: string[] }>>({});
  const [submittedItems, setSubmittedItems] = useState<number[]>([]);
  const [perguntaImagens, setPerguntaImagens] = useState<PerguntaImagem[]>([]);
  
  // Hook para modo offline
  const { saveOffline, isOnline } = useOfflineMode();
  
  // Hook para sincronização de cache
  const { addSyncListener, removeSyncListener, markAsPending } = useCacheSync();

  // Sincronizar dados do cache quando carregados
  useEffect(() => {
    if (resultado) {
      logCache('dados_sincronizados', 'procedimento', { 
        orderServiceId, 
        itemsCount: resultado.items?.length || 0 
      });
      setFormData(resultado.formData || {});
      setPerguntaImagens(resultado.perguntaImagens || []);
    }
  }, [resultado]);

  // Adicionar listener de sincronização
  useEffect(() => {
    const componentId = `Procedimento_${orderServiceId}`;
    
    // Função de sincronização que será chamada pelo header
    const syncCallback = async () => {
      logForm('sincronização', 'procedimento', { orderServiceId, trigger: 'header' });
      try {
        // Atualizar cache com dados do banco
        await refresh();
        logForm('sincronizado', 'procedimento', { orderServiceId });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        logError('Procedimento', 'Erro na sincronização', { orderServiceId, error: errorMessage });
      }
    };

    // Registrar listener
    addSyncListener(componentId, syncCallback);

    // Cleanup: remover listener quando componente for desmontado
    return () => {
      removeSyncListener(componentId);
    };
  }, [orderServiceId]); // Removidas dependências que causavam loops

  const handleSectionSubmit = async (parentId: number) => {
    if (!resultado) return;

    try {
      const respostas = resultado.items
        .filter((item) => item.idPai === parentId)
        .map((item) => {
          const formItem = formData[item.id];
          return {
            quizReportId: item.id,
            observacao: formItem?.comentario || '',
            imagens: formItem?.imagens || [],
          };
        });

      if (respostas.length === 0) {
        Alert.alert('Aviso', 'Nenhuma resposta para enviar nesta seção.');
        return;
      }

      logForm('enviando', 'procedimento_secao', { 
        orderServiceId, 
        parentId, 
        responsesCount: respostas.length 
      });

      // Se estiver offline, salvar localmente
      if (!isOnline) {
        logForm('salvando_offline', 'procedimento_secao', {
          orderServiceId,
          parentId
        });

        // Salvar no cache offline
        const responsesArray = respostas.map(resposta => ({
          orderServiceId,
          quizId: resposta.quizReportId,
          resposta: 'N/OK',
          reprovacao: false,
          observacao: resposta.observacao,
          imagens: resposta.imagens.map(id => ({ id: String(id), uri: '' }))
        }));
        await OfflineResponseService.saveResponses(orderServiceId, responsesArray);

        // Salvar no sistema offline para sincronização futura
        for (const resposta of respostas) {
          await saveOffline(
            orderServiceId,
            resposta.quizReportId,
            'N/OK',
            false,
            resposta.observacao,
            []
          );
        }

        setSubmittedItems((prev) => [...prev, parentId]);
        logQueue('adicionado', `procedimento_${orderServiceId}_${parentId}`, 'pendente');
        logSuccess('Procedimento', 'Dados salvos offline', { orderServiceId, parentId });
        
        Alert.alert(
          'Salvo Offline',
          'Dados salvos localmente no cache. Serão sincronizados quando a conexão for restaurada.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Se estiver online, tentar enviar normalmente
      await enviarRespostasQuiz(orderServiceId, respostas);
      setSubmittedItems((prev) => [...prev, parentId]);
      logSuccess('Procedimento', 'Dados enviados online', { orderServiceId, parentId });
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('Procedimento', 'Erro ao enviar dados', { orderServiceId, parentId, error: errorMessage });
      
      // Se falhou online, tentar salvar offline
      if (isOnline) {
        logForm('falha_online', 'procedimento_secao', {
          orderServiceId,
          parentId
        });

        Alert.alert(
          'Falha na Conexão',
          'Tentando salvar dados offline...',
          [{ text: 'OK' }]
        );

        try {
          // Recriar respostas para o modo offline
          const respostas = resultado.items
            .filter((item) => item.idPai === parentId)
            .map((item) => {
              const formItem = formData[item.id];
              return {
                quizReportId: item.id,
                observacao: formItem?.comentario || '',
                imagens: formItem?.imagens || [],
              };
            });

          // Salvar no cache offline
          const responsesArray = respostas.map(resposta => ({
            orderServiceId,
            quizId: resposta.quizReportId,
            resposta: 'N/OK',
            reprovacao: false,
            observacao: resposta.observacao,
            imagens: resposta.imagens.map(id => ({ id: String(id), uri: '' }))
          }));
          await OfflineResponseService.saveResponses(orderServiceId, responsesArray);

          // Salvar no sistema offline
          for (const resposta of respostas) {
            await saveOffline(
              orderServiceId,
              resposta.quizReportId,
              'N/OK',
              false,
              resposta.observacao,
              []
            );
          }

          setSubmittedItems((prev) => [...prev, parentId]);
          logQueue('adicionado', `procedimento_${orderServiceId}_${parentId}`, 'pendente');
          logSuccess('Procedimento', 'Dados salvos offline após falha online', { orderServiceId, parentId });
          
          Alert.alert(
            'Salvo Offline',
            'Dados salvos localmente no cache devido à falha na conexão.',
            [{ text: 'OK' }]
          );
        } catch (offlineError) {
          logError('Procedimento', 'Falha ao salvar offline', { orderServiceId, parentId, error: offlineError });
          Alert.alert('Erro', 'Falha ao salvar dados offline.');
        }
      }
    }
  };

    const handleImageUpload = (itemId: number, imagemUri: string) => {
        console.log("Upload de imagem:", { itemId, imagemUri });
        setPerguntaImagens((prev) => [
            ...prev.filter((img) => img.idPergunta !== itemId),
            { idPergunta: itemId, imagemUri },
        ]);
        console.log("Estado atualizado de perguntaImagens após upload:", perguntaImagens);
    };

    const handleImageDelete = (itemId: number, imageUri: string) => {
        console.log("Deletando imagem:", { itemId, imageUri });
        setPerguntaImagens((prevPerguntaImagens) =>
            prevPerguntaImagens.filter((pergunta) => pergunta.imagemUri !== imageUri && pergunta.idPergunta === itemId)
        );
        console.log("Estado atualizado de perguntaImagens após deleção:", perguntaImagens);
    };

    const renderItems = (parentId: number) => {
    if (!resultado) return null;
    
    const parentItems = resultado.items.filter((item) => item.idPai === parentId);
    if (parentItems.length === 0) return null;

    return (
      <View style={styles.itemContainer}>
        {parentItems.map((item) => (
          <View key={item.id} style={styles.item}>
            <Text style={styles.question}>{item.pergunta}</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite um comentário"
              value={formData[item.id]?.comentario || ''}
              onChangeText={(text) => {
                const newFormData = {
                  ...formData,
                  [item.id]: { ...formData[item.id], comentario: text },
                };
                setFormData(newFormData);
                
                // Atualizar cache com dados modificados
                if (resultado) {
                  updateCache({
                    ...resultado,
                    formData: newFormData
                  });
                  
                  // Marcar como pendente para sincronização
                  markAsPending(`Procedimento_${orderServiceId}`);
                }
              }}
              multiline
            />
            <ImageUploader
              imagensUris={perguntaImagens
                .filter((p) => p.idPergunta === item.id)
                .map((p) => p.imagemUri || '')}
              onUpload={(imageUri: string) => handleImageUpload(item.id, imageUri)}
              onDelete={(imageUri: string) => handleImageDelete(item.id, imageUri)}
            />
          </View>
        ))}
      </View>
    );
  };

  if (loading) return <Text>Carregando...</Text>;

  if (!resultado || !resultado.items || resultado.items.length === 0) {
    return <Text>Nenhuma pergunta encontrada.</Text>;
  }

  return (
    <View style={styles.container}>
      {resultado.items
        .filter((item) => item.idPai === null && item.id !== 1 && item.id !== 6)
        .map((parent) => (
          <View key={parent.id} style={styles.section}>
            <Text style={styles.sectionTitle}>{parent.pergunta}</Text>
            {renderItems(parent.id)}
            <TouchableOpacity
              style={styles.submitButton}
              onPress={() => handleSectionSubmit(parent.id)}
              disabled={submittedItems.includes(parent.id)}
            >
              <Text style={styles.submitButtonText}>
                {submittedItems.includes(parent.id) ? 'Enviado' : 'Enviar'}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
    </View>
  );
};




const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 10,
  },
  section: {
    marginBottom: 20,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontWeight: 'bold',
    fontSize: 18,
    color: colors.secondary,
    marginBottom: 15,
  },
  itemContainer: {
    marginBottom: 15,
  },
  item: {
    marginBottom: 15,
  },
  question: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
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

export default Procedimento;
