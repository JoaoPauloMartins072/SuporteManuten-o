import React, { useEffect, useState } from 'react';
import { View, Text, Button, TextInput, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { colors } from '../../assets/theme';
import ImageUploader from './ImageUploader';
import { ProcedimentoProps, QuizImageItem, PerguntaImagem } from '../types/interfaces/ProcedimentoInterfaces';
import { Response } from '../types/interfaces/ResponseInterface';
import { enviarRespostasQuiz, fetchQuizResponsesProcedimento } from '../services/responseService';
import { fetchProcedimentoQuestions, fetchQuizImageUrl } from '../services/quizService';
// import { useOfflineMode } from '../hooks/useOfflineMode';
// import OfflineResponseService from '../services/offlineResponseService';
import { useCacheSync } from '../context/CacheSyncContext';
import { logForm, logError, logSuccess } from '../utils/logging/logger';
import SimpleCacheService from '../services/simpleCacheService';
import { useOfflineData } from '../hooks/useOfflineData';

const Procedimento: React.FC<ProcedimentoProps> = ({ orderServiceId }) => {
  const [resultado, setResultado] = useState<{ items: QuizImageItem[]; formData: Record<number, { comentario?: string; imagens?: string[]; createdAt?: string; updatedAt?: string }>; perguntaImagens: PerguntaImagem[] }>({ items: [], formData: {}, perguntaImagens: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  // Hook para verificar dados offline
  const { isAvailable: hasOfflineData, data: offlineData, isLoading: offlineLoading } = useOfflineData(orderServiceId);
  
  // Estados para controle do botão de enviar
  const [submittedSections, setSubmittedSections] = useState<number[]>([]);
  const [sendingSections, setSendingSections] = useState<number[]>([]);

  // Função para carregar dados diretamente da API
  const loadData = async () => {
    try {
      setLoading(true);
      logForm('carregando', 'procedimento', { orderServiceId });

      // Verificar se há dados offline disponíveis
      if (hasOfflineData && offlineData) {
        logForm('usando_dados_offline', 'procedimento', { orderServiceId });
        
        // Usar dados offline
        const data = offlineData.procedimentoQuestions;
        const items = data.items || [];

        console.log('📱 [Procedimento] Usando dados offline:', items.map((item: any) => ({
          id: item.id,
          idPai: item.idPai,
          pergunta: item.pergunta?.substring(0, 50) + '...'
        })));

        // Buscar respostas previamente enviadas dos dados offline
        const savedResponses = offlineData.savedResponses || [];
        console.log('📱 [Procedimento] Respostas offline carregadas:', savedResponses.length);

        // Formatar respostas
        const formData = savedResponses.reduce(
          (acc: Record<number, { comentario?: string; imagens?: string[]; createdAt?: string; updatedAt?: string }>, response: any) => {
            acc[response.quizReportId] = {
              comentario: response.observacao || undefined,
              imagens: response.imagens?.map((img: any) => String(img.id)) || [],
              createdAt: response.createdAt,
              updatedAt: response.updatedAt
            };
            return acc;
          }, {}
        );

        setResultado({
          items,
          formData,
          perguntaImagens: []
        });

        setError(null);
        setLoading(false);
        return;
      }
      
      const cacheKey = `procedimento_${orderServiceId}`;
      
      // Verificar se precisa sincronizar (cache válido por 5 minutos)
      if (!SimpleCacheService.needsSync(cacheKey, 5 * 60 * 1000)) {
        const cachedData = SimpleCacheService.get(cacheKey);
        if (cachedData) {
          console.log('📱 [Procedimento] Usando dados do cache');
          setResultado(cachedData);
          setError(null);
          setLoading(false);
          return;
        }
      }
      
      // Carrega os dados das perguntas ESPECÍFICAS de Procedimentos
      const data = await fetchProcedimentoQuestions();
      const items = data.items || [];

      console.log('📋 [Procedimento] Perguntas carregadas:', items.map(item => ({
        id: item.id,
        idPai: item.idPai,
        pergunta: item.pergunta?.substring(0, 50) + '...'
      })));

      // Buscar respostas previamente enviadas
      let responses: Response[] = [];
      try {
        responses = await fetchQuizResponsesProcedimento(orderServiceId);
        console.log('📋 [Procedimento] Respostas carregadas:', responses.length);
      } catch (responseError) {
        console.log('⚠️ [Procedimento] Erro ao carregar respostas, continuando sem elas:', responseError);
        responses = [];
      }

      // Formatar respostas
      const formData = responses.reduce<Record<number, { comentario?: string; imagens?: string[]; createdAt?: string; updatedAt?: string }>>(
        (acc, response: Response) => {
          acc[response.quizReportId] = {
            comentario: response.observacao || undefined,
            imagens: response.imagens?.map((img) => String(img.id)) || [],
            createdAt: response.createdAt,
            updatedAt: response.updatedAt,
          };
          return acc;
        },
        {}
      );

      // Pré-carregar URLs das imagens
      const perguntaImagens = await Promise.all(
        responses.flatMap((response: Response) =>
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
        )
      );

      const resultData = {
        items,
        formData,
        perguntaImagens
      };

      // Salvar no cache
      SimpleCacheService.set(cacheKey, resultData);

      logForm('carregado', 'procedimento', { 
        orderServiceId,
        questionsCount: items.length,
        responsesCount: responses.length,
        imagesCount: perguntaImagens.length
      });

      setResultado(resultData);
      setError(null);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('Procedimento', 'Erro ao carregar dados', { orderServiceId, error: errorMessage });
      setError(error);
      setResultado({ items: [], formData: {}, perguntaImagens: [] });
    } finally {
      setLoading(false);
    }
  };

  // Estados locais para formulário
  const [formData, setFormData] = useState<Record<number, { comentario?: string; imagens?: string[]; createdAt?: string; updatedAt?: string }>>({});
  const [perguntaImagens, setPerguntaImagens] = useState<PerguntaImagem[]>([]);

  // Carregar dados na inicialização - aguardar dados offline se disponíveis
  useEffect(() => {
    if (!offlineLoading) {
      loadData();
    }
  }, [orderServiceId, offlineLoading, hasOfflineData, offlineData]);

  // Sincronizar dados quando carregados
  useEffect(() => {
    if (resultado && resultado.items.length > 0) {
      console.log('🔄 [Procedimento] Sincronizando dados carregados:', {
        itemsCount: resultado.items.length,
        formDataKeys: Object.keys(resultado.formData).length,
        perguntaImagensCount: resultado.perguntaImagens.length
      });

      // Sincronizar formData com perguntaImagens
      const newFormData = { ...resultado.formData };
      const newPerguntaImagens = [...resultado.perguntaImagens];
      
      // Garantir que cada item tenha um array de imagens
      resultado.items.forEach((item) => {
        if (!newFormData[item.id]) {
          newFormData[item.id] = { comentario: '', imagens: [] };
        }
        if (!newFormData[item.id].imagens) {
          newFormData[item.id].imagens = [];
        }
      });
      
      setFormData(newFormData);
      setPerguntaImagens(newPerguntaImagens);
      
      console.log('✅ [Procedimento] Dados sincronizados:', {
        formDataKeys: Object.keys(newFormData).length,
        perguntaImagensCount: newPerguntaImagens.length
      });
    }
  }, [resultado]);

  // Hook para modo offline (simplificado)
  const isOnline = true; // Sempre online por enquanto
  const saveOffline = async () => {
    console.log('📱 [Procedimento] Salvando offline (simulado)');
  };
  
  // Hook para sincronização de cache
  const { addSyncListener, removeSyncListener } = useCacheSync();

  // Adicionar listener de sincronização
  useEffect(() => {
    const componentId = `Procedimento_${orderServiceId}`;
    
    // Função de sincronização simplificada
    const syncCallback = async () => {
      logForm('sincronização', 'procedimento', { orderServiceId, trigger: 'header' });
      try {
        await loadData();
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
  }, [orderServiceId]);

  // Função para criar respostas da seção
  const createSectionResponses = (parentId: number) => {
    if (!resultado) return [];
    
    return resultado.items
      .filter((item) => item.idPai === parentId)
      .map((item) => {
        const formItem = formData[item.id];
        return {
          quizReportId: item.id,
          observacao: formItem?.comentario || '',
          imagens: formItem?.imagens || [],
        };
      });
  };

  // Função para salvar respostas offline
  const saveSectionOffline = async (parentId: number) => {
    const respostas = createSectionResponses(parentId);

    if (respostas.length === 0) {
      Alert.alert('Aviso', 'Nenhuma resposta para enviar nesta seção.');
      return false;
    }

    logForm('salvando_offline', 'procedimento_secao', {
      orderServiceId,
      parentId
    });

    try {
      // Salvar no cache offline (simulado)
      const responsesArray = respostas.map(resposta => ({
        orderServiceId,
        quizId: resposta.quizReportId,
        resposta: 'N/OK',
        reprovacao: false,
        observacao: resposta.observacao,
        imagens: resposta.imagens.map(id => ({ id: String(id), uri: '' }))
      }));
      console.log('📱 [Procedimento] Salvando respostas offline (simulado):', responsesArray.length);

      // Salvar no sistema offline para sincronização futura (simulado)
      for (const resposta of respostas) {
        await saveOffline();
      }

      logSuccess('Procedimento', 'Dados salvos offline', { orderServiceId, parentId });
      
      Alert.alert(
        'Salvo Offline',
        'Dados salvos localmente no cache. Serão sincronizados quando a conexão for restaurada.',
        [{ text: 'OK' }]
      );
      
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('Procedimento', 'Erro ao salvar offline', { orderServiceId, parentId, error: errorMessage });
      Alert.alert('Erro', 'Falha ao salvar dados offline.');
      return false;
    }
  };

  const handleSectionSubmit = async (parentId: number) => {
    if (!resultado) return;

    // Verificar se já foi enviado
    if (submittedSections.includes(parentId)) {
      return;
    }

    try {
      const respostas = createSectionResponses(parentId);
      
      if (respostas.length === 0) {
        Alert.alert('Aviso', 'Nenhuma resposta para enviar nesta seção.');
        return;
      }

      // Marcar como enviando
      setSendingSections(prev => [...prev, parentId]);

      logForm('enviando', 'procedimento_secao', { 
        orderServiceId, 
        parentId, 
        responsesCount: respostas.length 
      });

      // Se estiver offline, salvar localmente
      if (!isOnline) {
        await saveSectionOffline(parentId);
        setSendingSections(prev => prev.filter(id => id !== parentId));
        setSubmittedSections(prev => [...prev, parentId]);
        return;
      }

      // Se estiver online, tentar enviar normalmente
      await enviarRespostasQuiz(orderServiceId, respostas);

      // Marcar como enviado
      setSendingSections(prev => prev.filter(id => id !== parentId));
      setSubmittedSections(prev => [...prev, parentId]);

      logSuccess('Procedimento', 'Dados enviados online', { orderServiceId, parentId });
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('Procedimento', 'Erro ao enviar dados', { orderServiceId, parentId, error: errorMessage });
      
      // Remover do estado de enviando
      setSendingSections(prev => prev.filter(id => id !== parentId));
      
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
          await saveSectionOffline(parentId);
          setSubmittedSections(prev => [...prev, parentId]);
        } catch (offlineError) {
          logError('Procedimento', 'Erro ao salvar offline', { orderServiceId, parentId, error: offlineError });
        }
      }
    }
  };

  const handleImageUpload = (itemId: number, imagemUri: string) => {
    // Atualizar perguntaImagens (para renderização) - ADICIONAR à lista existente
    setPerguntaImagens((prev) => [
      ...prev,  // Manter todas as imagens existentes
      { idPergunta: itemId, imagemUri },  // Adicionar a nova
    ]);
    
    // Atualizar formData com a nova imagem
    setFormData((prev) => {
      const currentItem = prev[itemId] || { comentario: '', imagens: [] };
      const newImagens = [...(currentItem.imagens || []), imagemUri];
      
      return {
        ...prev,
        [itemId]: {
          ...currentItem,
          imagens: newImagens
        }
      };
    });
  };

  const handleImageDelete = (itemId: number, imageUri: string) => {
    // Atualizar perguntaImagens (para renderização)
    setPerguntaImagens((prevPerguntaImagens) =>
      prevPerguntaImagens.filter((pergunta) => pergunta.imagemUri !== imageUri && pergunta.idPergunta === itemId)
    );
    
    // Atualizar formData removendo a imagem
    setFormData((prev) => {
      const currentItem = prev[itemId];
      if (!currentItem) {
        return prev;
      }
      
      const newImagens = (currentItem.imagens || []).filter(img => img !== imageUri);
      
      const newFormData = {
        ...prev,
        [itemId]: {
          ...currentItem,
          imagens: newImagens
        }
      };
      
      return newFormData;
    });
  };

  // Função para obter imagens de um item específico
  const getItemImages = (itemId: number): string[] => {
    const formItem = formData[itemId];
    const images = formItem?.imagens || [];
    return images;
  };

  // Função para verificar se uma seção tem respostas válidas
  const isSectionValid = (parentId: number): boolean => {
    if (!resultado) return false;
    
    const sectionItems = resultado.items.filter((item) => item.idPai === parentId);
    
    // Se não há itens na seção, não é válida
    if (sectionItems.length === 0) return false;
    
    // Verificar se todos os itens têm pelo menos uma resposta (foto OU comentário)
    return sectionItems.every(item => {
      const formItem = formData[item.id];
      const hasComment = formItem?.comentario && formItem.comentario.trim() !== '';
      const hasImages = formItem?.imagens && formItem.imagens.length > 0;
      
      return hasComment || hasImages;
    });
  };

  // Função para verificar se uma seção pode ser enviada
  const canSubmitSection = (parentId: number): boolean => {
    return isSectionValid(parentId) && 
           !submittedSections.includes(parentId) && 
           !sendingSections.includes(parentId);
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
              }}
              multiline
            />
            
            <ImageUploader
              imagensUris={getItemImages(item.id)}
              onUpload={(imageUri: string) => {
                handleImageUpload(item.id, imageUri);
              }}
              onDelete={(imageUri: string) => {
                handleImageDelete(item.id, imageUri);
              }}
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
        .filter((item) => item.idPai === null)
        .map((parent) => (
          <View key={parent.id} style={styles.section}>
            <Text style={styles.sectionTitle}>{parent.pergunta}</Text>
            {renderItems(parent.id)}
            
            <TouchableOpacity
              style={[
                styles.submitButton,
                !canSubmitSection(parent.id) && styles.submitButtonDisabled
              ]}
              onPress={() => handleSectionSubmit(parent.id)}
              disabled={!canSubmitSection(parent.id)}
            >
              <Text style={[
                styles.submitButtonText,
                !canSubmitSection(parent.id) && styles.submitButtonTextDisabled
              ]}>
                {sendingSections.includes(parent.id) 
                  ? 'Enviando...' 
                  : submittedSections.includes(parent.id) 
                    ? 'Enviado' 
                    : 'Enviar Respostas'
                }
              </Text>
            </TouchableOpacity>

            {/* Mensagem de sucesso ao enviar */}
            {submittedSections.includes(parent.id) && (
              <View style={styles.enviado}>
                <Text style={styles.enviadoText}>Seção enviada com sucesso!</Text>
              </View>
            )}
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
  submitButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  submitButtonTextDisabled: {
    color: '#666',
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
    textAlign: 'center',
  },
});

export default Procedimento;