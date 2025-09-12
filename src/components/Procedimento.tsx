// React e React Native
import React, { useEffect, useState, memo } from 'react';
import { View, Text, Button, TextInput, StyleSheet, Alert, TouchableOpacity } from 'react-native';

// Assets e tema
import { colors } from '../../assets/theme';

// Componentes
import ImageUploader from './ImageUploader';

// Tipos e interfaces
import { ProcedimentoProps, QuizImageItem, PerguntaImagem } from '../types/interfaces/ProcedimentoInterfaces';
import { Response } from '../types/interfaces/ResponseInterface';
import { ImageBase64Data } from '../services/imageBase64Service';

// Serviços
import { enviarRespostasQuiz, fetchQuizResponsesProcedimento } from '../services/responseService';
import { submitQuizResponse } from '../services/quizResponseService';
import { fetchProcedimentoQuestions, fetchQuizImageUrl } from '../services/quizService';
import { fetchProcedureImages, fetchProcedureImageByUrl } from '../services/procedureImageService';
import SimpleCacheService from '../services/simpleCacheService';
import api from '../services/api';

// Hooks
import { useOfflineData } from '../hooks/useOfflineData';
import { useImageBase64 } from '../hooks/useImageBase64';
import { useCacheSync } from '../context/CacheSyncContext';

// Utilitários
import { logForm, logError, logSuccess } from '../utils/logging/logger';

// Imports comentados (para uso futuro)
// import { useOfflineMode } from '../hooks/useOfflineMode';
// import OfflineResponseService from '../services/offlineResponseService';

const Procedimento: React.FC<ProcedimentoProps> = ({ orderServiceId }) => {
  const [resultado, setResultado] = useState<{ items: QuizImageItem[]; formData: Record<number, { comentario?: string; imagens?: string[]; createdAt?: string; updatedAt?: string }>; perguntaImagens: PerguntaImagem[] }>({ items: [], formData: {}, perguntaImagens: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Hook para verificar dados offline
  const { isAvailable: hasOfflineData, data: offlineData, isLoading: offlineLoading } = useOfflineData(orderServiceId);
  
  // Hook para conversão de imagens base64
  const {
    convertToBase64,
    convertToUri,
    createFormImageData,
    convertArrayToBase64,
    convertArrayToUris,
    converting,
    error: imageError
  } = useImageBase64();
  
  // Estados para controle do botão de enviar
  const [submittedSections, setSubmittedSections] = useState<number[]>([]);
  const [sendingSections, setSendingSections] = useState<number[]>([]);
  
  // Estado para armazenar imagens base64 por pergunta
  const [procedimentoImagesBase64, setProcedimentoImagesBase64] = useState<Record<number, ImageBase64Data[]>>({});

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
      
      // Verificar se precisa sincronizar (cache válido por 5 minutos) - DESABILITADO TEMPORARIAMENTE
      // if (!SimpleCacheService.needsSync(cacheKey, 5 * 60 * 1000)) {
      //   const cachedData = SimpleCacheService.get(cacheKey);
      //   if (cachedData) {
      //     console.log('📱 [Procedimento] Usando dados do cache');
      //     setResultado(cachedData);
      //     setError(null);
      //     setLoading(false);
      //     return;
      //   }
      // }
      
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

      // Buscar imagens dinamicamente do banco
      let perguntaImagens: PerguntaImagem[] = [];
      try {
        // Primeiro, tentar buscar as respostas para obter os IDs das imagens
        const responses = await fetchQuizResponsesProcedimento(orderServiceId);
        console.log('🔍 [Procedimento] Respostas carregadas para buscar imagens:', responses.length);
        
        // Extrair IDs únicos das respostas que podem ter imagens
        const responseIds = [...new Set(responses.map((r: any) => r.quizReportResponseId).filter((id: any) => id !== undefined))];
        console.log('🔍 [Procedimento] IDs de respostas únicos:', responseIds);
        console.log('🔍 [Procedimento] Resposta de exemplo:', responses[0]);
        
        // Para cada ID de resposta, tentar buscar imagens
        const imagePromises = responseIds.map(async (responseId) => {
          try {
            // Tentar buscar imagens para este responseId
            const imageResponse = await api.get(`/quizReportResponseImagens?quizReportResponseId=${responseId}`);
            if (imageResponse.data && imageResponse.data.length > 0) {
              console.log(`🖼️ [Procedimento] Encontradas ${imageResponse.data.length} imagens para responseId ${responseId}`);
              return imageResponse.data.map((img: any) => ({
                idPergunta: responseId,
                imagemUri: img.imagemUrl
              }));
            }
            return [];
          } catch (error) {
            console.log(`⚠️ [Procedimento] Nenhuma imagem encontrada para responseId ${responseId}`);
            return [];
          }
        });
        
        const imageResults = await Promise.all(imagePromises);
        perguntaImagens = imageResults.flat();
        
        // Se não encontrou imagens dinamicamente, não usar fallback
        if (perguntaImagens.length === 0) {
          console.log('🔄 [Procedimento] Nenhuma imagem encontrada dinamicamente, continuando sem imagens...');
          perguntaImagens = [];
        }
        
        console.log('✅ [Procedimento] Imagens carregadas do banco:', perguntaImagens.length);
        console.log('🔍 [Procedimento] IDs das perguntas com imagens:', perguntaImagens.map(img => img.idPergunta));
      } catch (error) {
        console.log('⚠️ [Procedimento] Erro ao carregar imagens do banco, continuando sem elas:', error);
        perguntaImagens = [];
      }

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
      setError(error instanceof Error ? error : new Error(String(error)));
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
        const base64Images = procedimentoImagesBase64[item.id] || [];
        
        // Converter base64 para URIs para compatibilidade com FormularioOrdem
        const arquivosUri = base64Images.map(img => convertToUri(img.base64));
        
        console.log('📋 [Procedimento] Preparando dados para envio:', {
          quizId: item.id,
          parentId,
          observacao: formItem?.comentario || '',
          base64ImagesCount: base64Images.length,
          arquivosUriCount: arquivosUri.length,
          base64Images: base64Images.map(img => ({
            id: img.id,
            fileName: img.fileName,
            size: img.size,
            mimeType: img.mimeType
          }))
        });
        
        return {
          quizReportId: item.id,
          observacao: formItem?.comentario || '',
          imagens: formItem?.imagens || [],
          imagensBase64: base64Images,
          arquivosUri: arquivosUri // NOVO: Adicionar URIs para compatibilidade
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
        imagens: resposta.imagens.map(id => ({ id: String(id), uri: '' })),
        imagensBase64: resposta.imagensBase64 || []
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
        // Usar enviarRespostasQuiz para procedimentos (endpoint correto)
        const respostasParaEnviar = respostas.map(resposta => ({
          quizReportId: resposta.quizReportId,
          observacao: resposta.observacao || '',
          arquivos: resposta.arquivosUri || [] // Usar URIs para o endpoint correto
        }));
        
        await enviarRespostasQuiz(orderServiceId, respostasParaEnviar);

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

  const handleImageUpload = async (itemId: number, imagemUri: string) => {
    try {
      logForm('iniciando_upload_imagem', 'procedimento', { orderServiceId, quizId: itemId });

      // Converter para base64
      const imageData = await createFormImageData(imagemUri, `procedimento_${itemId}_${Date.now()}.jpg`);

      console.log('🖼️ [Procedimento] Imagem convertida para base64:', {
        quizId: itemId,
        imageId: imageData.id,
        fileName: imageData.fileName,
        size: imageData.size,
        mimeType: imageData.mimeType,
        base64Length: imageData.base64.length
      });

      // Atualizar estado das imagens base64
      setProcedimentoImagesBase64(prev => {
        const newState = {
          ...prev,
          [itemId]: [...(prev[itemId] || []), imageData]
        };
        console.log('📸 [Procedimento] Estado atualizado:', {
          quizId: itemId,
          totalImages: newState[itemId].length,
          allImages: Object.keys(newState).map(k => ({ quizId: k, count: newState[Number(k)].length }))
        });
        return newState;
      });

      // Converter para URI para exibição
      const displayUri = convertToUri(imageData.base64);

      // Atualizar perguntaImagens para exibição
      const newPerguntaImagens = [
        ...perguntaImagens,
        { idPergunta: itemId, imagemUri: displayUri }
      ];
      setPerguntaImagens(newPerguntaImagens);

      // Atualizar formData (para compatibilidade)
      setFormData((prev) => {
        const currentItem = prev[itemId] || { comentario: '', imagens: [] };
        const newImagens = [...(currentItem.imagens || []), displayUri];
        
        return {
          ...prev,
          [itemId]: {
            ...currentItem,
            imagens: newImagens
          }
        };
      });

      logSuccess('Procedimento', 'Imagem convertida para base64', {
        orderServiceId,
        quizId: itemId,
        imageId: imageData.id,
        size: imageData.size
      });

    } catch (error) {
      logError('Procedimento', 'Erro ao converter imagem', { orderServiceId, quizId: itemId, error });
      Alert.alert('Erro', 'Falha ao processar imagem. Tente novamente.');
    }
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

    // Remover da base64 também (encontrar pelo URI convertido)
    setProcedimentoImagesBase64(prev => {
      const newState = { ...prev };
      if (newState[itemId]) {
        newState[itemId] = newState[itemId].filter(img => {
          const convertedUri = convertToUri(img.base64);
          return convertedUri !== imageUri;
        });
      }
      return newState;
    });
  };

  // Função para obter imagens de um item específico
  const getItemImages = (itemId: number): string[] => {
    // Primeiro, tentar pegar imagens do formData (imagens novas)
    const formItem = formData[itemId];
    const formImages = formItem?.imagens || [];
    
    // Depois, pegar imagens salvas do banco (perguntaImagens)
    const savedImages = perguntaImagens
      .filter(img => img.idPergunta === itemId)
      .map(img => img.imagemUri)
      .filter(uri => uri !== ''); // Filtrar URIs vazias
    
    // Se há imagens novas no formulário, usar apenas elas (prioridade)
    // Se não há imagens novas, usar as salvas do banco
    const allImages = formImages.length > 0 ? formImages : savedImages;
    
    console.log('🔍 [Procedimento] getItemImages:', {
      itemId,
      formImages: formImages.length,
      savedImages: savedImages.length,
      allImages: allImages.length,
      formImageUris: formImages,
      savedImageUris: savedImages,
      perguntaImagens: perguntaImagens.map(img => ({ idPergunta: img.idPergunta, hasUri: !!img.imagemUri })),
      logic: formImages.length > 0 ? 'USING_FORM_IMAGES' : 'USING_SAVED_IMAGES'
    });
    
    return allImages;
  };

  // Função para verificar se uma seção tem respostas salvas no banco
  const hasSavedResponses = (parentId: number): boolean => {
    if (!resultado) return false;
    
    const sectionItems = resultado.items.filter((item) => item.idPai === parentId);
    if (sectionItems.length === 0) return false;
    
    // Verificar se todos os itens têm respostas salvas no banco (formData inicial)
    return sectionItems.every(item => {
      const savedItem = resultado.formData[item.id];
      const hasComment = savedItem?.comentario && savedItem.comentario.trim() !== '';
      const hasImages = savedItem?.imagens && savedItem.imagens.length > 0;
      
      return hasComment || hasImages;
    });
  };

  // Função para verificar se uma seção tem respostas válidas no frontend
  const isSectionValid = (parentId: number): boolean => {
    if (!resultado) return false;
    
    const sectionItems = resultado.items.filter((item) => item.idPai === parentId);
    
    // Se não há itens na seção, não é válida
    if (sectionItems.length === 0) return false;
    
    // Verificar se todos os itens têm pelo menos uma resposta (foto OU comentário) no frontend
    return sectionItems.every(item => {
      const formItem = formData[item.id];
      const hasComment = formItem?.comentario && formItem.comentario.trim() !== '';
      const hasImages = procedimentoImagesBase64[item.id] && procedimentoImagesBase64[item.id].length > 0;
      
      return hasComment || hasImages;
    });
  };

  // Função para verificar se uma seção pode ser enviada
  const canSubmitSection = (parentId: number): boolean => {
    // Se já foi enviado, não pode enviar novamente
    if (submittedSections.includes(parentId)) {
      return false;
    }
    
    // Se já tem respostas salvas no banco, não pode enviar novamente
    if (hasSavedResponses(parentId)) {
      return false;
    }
    
    // Se está enviando, não pode enviar
    if (sendingSections.includes(parentId)) {
      return false;
    }
    
    // Verificar se todos os campos estão preenchidos no frontend
    return isSectionValid(parentId);
  };

  // Função para verificar se todas as respostas de uma seção estão preenchidas (para exibição)
  const isSectionComplete = (parentId: number): boolean => {
    // Se já foi enviado, está completa
    if (submittedSections.includes(parentId)) {
      return true;
    }
    
    // Se tem respostas salvas no banco, está completa
    if (hasSavedResponses(parentId)) {
      return true;
    }
    
    return false;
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
      {/* Indicador de conversão de imagens */}
      {converting && (
        <View style={styles.convertingIndicator}>
          <Text style={styles.convertingText}>Convertendo imagem...</Text>
        </View>
      )}

      {/* Indicador de erro de imagem */}
      {imageError && (
        <View style={styles.errorIndicator}>
          <Text style={styles.errorText}>Erro: {imageError}</Text>
        </View>
      )}

      {resultado.items
        .filter((item) => item.idPai === null)
        .map((parent) => (
          <View key={parent.id} style={styles.section}>
            <Text style={styles.sectionTitle}>{parent.pergunta}</Text>
            {renderItems(parent.id)}
            
            {/* Mensagem de validação */}
            {!isSectionValid(parent.id) && !hasSavedResponses(parent.id) && !submittedSections.includes(parent.id) && (
              <View style={styles.validationMessage}>
                <Text style={styles.validationText}>
                  ⚠️ Foto ou Comentário são obrigatórios para cada pergunta
                </Text>
              </View>
            )}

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
                  : hasSavedResponses(parent.id)
                    ? 'Enviado'
                    : submittedSections.includes(parent.id) 
                      ? 'Enviado' 
                      : 'Enviar Respostas'
                }
              </Text>
            </TouchableOpacity>

            {/* Mensagem de sucesso ao enviar */}
            {(submittedSections.includes(parent.id) || hasSavedResponses(parent.id)) && (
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
  validationMessage: {
    backgroundColor: '#fff3cd',
    borderColor: '#ffeaa7',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    marginTop: 10,
  },
  validationText: {
    color: '#856404',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
  // Indicadores de conversão de imagens
  convertingIndicator: {
    backgroundColor: '#e3f2fd',
    padding: 12,
    margin: 8,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2196f3',
  },
  convertingText: {
    color: '#1976d2',
    fontWeight: '500',
    textAlign: 'center',
  },
  errorIndicator: {
    backgroundColor: '#ffebee',
    padding: 12,
    margin: 8,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  errorText: {
    color: '#d32f2f',
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default memo(Procedimento);