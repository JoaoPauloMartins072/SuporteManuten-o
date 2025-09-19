import React, { useState, useEffect, memo, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import Select from './Select';
import { colors } from '../../assets/theme';
import ImageUploader from './ImageUploader';
import OfflineResponseService from '../services/offlineResponseService';
import { submitQuizResponse } from '../services/quizResponseService';
import { useOfflineMode } from '../hooks/useOfflineMode';
import { useOfflineData } from '../hooks/useOfflineData';
import { useImageBase64 } from '../hooks/useImageBase64';
import { ImageBase64Service, ImageBase64Data } from '../services/imageBase64Service';
import { QuizApiResponse, FormularioOrdemProps, PerguntaImagem, QuizResponseImage } from '../types/interfaces/FormularioInterfaces';
import { fetchQuizData, fetchQuizImageUrl, fetchSavedResponses } from '../services/quizService';
import { useCacheSync } from '../context/CacheSyncContext';
import { logForm, logCache, logQueue, logError, logSuccess } from '../utils/logging/logger';

// Import do componente de validação (teste)
import { ValidationMessage } from './common/ValidationMessage';

// Hook de botões será usado futuramente
// import { useButtonStates } from '../hooks/useButtonStates';

// Interface estendida para incluir dados do formulário
interface FormularioOrdemData extends QuizApiResponse {
  formData: Record<number, { text: string; selected: string | null; imagem?: File | Blob; imagens?: QuizResponseImage[]; isFromDatabase?: boolean; }>;
  perguntaImagens: PerguntaImagem[];
}

const FormularioOrdem: React.FC<FormularioOrdemProps> = ({ orderServiceId }) => {
  // Estados locais simplificados
  const [resultado, setResultado] = useState<FormularioOrdemData>({ items: [], formData: {}, perguntaImagens: [], resultado: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Hook para verificar dados offline
  const { isAvailable: hasOfflineData, data: offlineData, isLoading: offlineLoading } = useOfflineData(orderServiceId);

  // Hook para gerenciar imagens base64
  const { 
    convertToBase64, 
    convertToUri, 
    createFormImageData,
    convertArrayToBase64,
    convertArrayToUris,
    converting,
    error: imageError 
  } = useImageBase64();

  // Hook para gerenciar estados de botão (será usado futuramente)
  // const buttonStates = useButtonStates({
  //   submittingText: 'Enviando...',
  //   submittedText: 'Enviado',
  //   defaultText: 'Enviar'
  // });

  // Estado para armazenar imagens em base64 por pergunta
  const [formImagesBase64, setFormImagesBase64] = useState<Record<number, ImageBase64Data[]>>({});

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

  // Função para carregar imagens das respostas salvas (modificada para base64)
  const loadSavedResponseImages = async (savedResponses: any[]): Promise<{ perguntaImagens: PerguntaImagem[], formImagesBase64: Record<number, ImageBase64Data[]> }> => {
    const perguntaImagens: PerguntaImagem[] = [];
    const formImagesBase64: Record<number, ImageBase64Data[]> = {};
    
    for (const response of savedResponses) {
      if (response.imagens && response.imagens.length > 0) {
        const base64Images: ImageBase64Data[] = [];
        
        for (const image of response.imagens) {
          if (image.base64) {
            // Imagem já está em base64
            const imageData: ImageBase64Data = {
              id: image.id,
              fileName: image.fileName || `image_${image.id}.jpg`,
              base64: image.base64,
              mimeType: image.mimeType || 'image/jpeg',
              size: image.size || 0,
              uploadedAt: image.uploadedAt || new Date().toISOString()
            };
            
            base64Images.push(imageData);
            
            // Converter para URI para exibição
            const displayUri = convertToUri(image.base64);
            perguntaImagens.push({
              idPergunta: response.quizId,
              imagemUri: displayUri
            });
          } else if (image.url) {
            // Imagem está como URL, converter para base64
            try {
              const imageData = await createFormImageData(image.url, image.fileName || `image_${image.id}.jpg`);
              base64Images.push(imageData);
              
              // Converter para URI para exibição
              const displayUri = convertToUri(imageData.base64);
              perguntaImagens.push({
                idPergunta: response.quizId,
                imagemUri: displayUri
              });
            } catch (error) {
              logError('FormularioOrdem', 'Erro ao converter URL para base64', { imageId: image.id, error });
            }
          }
        }
        
        if (base64Images.length > 0) {
          formImagesBase64[response.quizId] = base64Images;
        }
      }
    }
    
    return { perguntaImagens, formImagesBase64 };
  };

  // Função para processar respostas salvas
  const processSavedResponses = (savedResponses: any[]): Record<number, any> => {
    return savedResponses?.reduce((acc: any, response: any) => {
      acc[response.quizId] = {
        text: response.observacao || '',
        selected: response.resposta || null, // Mudança: null em vez de string vazia para campos vazios
        imagens: response.imagens || [],
        isFromDatabase: true, // Flag para identificar que veio do banco
      };
      return acc;
    }, {}) || {};
  };

  // Função para carregar dados
  const loadData = async () => {
    try {
      setLoading(true);
      logForm('carregando', 'formulario_ordem', { orderServiceId });

      // Verificar se há dados offline disponíveis
      if (hasOfflineData && offlineData) {
        logForm('usando_dados_offline', 'formulario_ordem', { orderServiceId });
        
        // Usar dados offline
        const quizData = offlineData.quizData;
        const savedResponses = offlineData.savedResponses || [];

        console.log('📱 [FORM1 FORMULÁRIO] Usando dados offline:', {
          perguntas: (quizData.items || []).map((item: any) => ({
            id: item.id,
            pergunta: item.pergunta,
            idPai: item.idPai
          })),
          respostas: (savedResponses || []).map((response: any) => ({
            id: response.id,
            quizId: response.quizId,
            resposta: response.resposta,
            observacao: response.observacao,
            imagens: response.imagens?.map((img: any) => img.id) || [],
            createdAt: response.createdAt,
            updatedAt: response.updatedAt
          }))
        });

        // Processar respostas salvas
        const initialFormData = processSavedResponses(savedResponses);

        // Carregar imagens das respostas salvas (modificado para base64)
        const { perguntaImagens: perguntasImagensQuiz, formImagesBase64: loadedFormImagesBase64 } = await loadSavedResponseImages(savedResponses);
        
        // Atualizar estado das imagens base64
        setFormImagesBase64(loadedFormImagesBase64);

        setResultado({
          ...quizData,
          formData: initialFormData,
          perguntaImagens: perguntasImagensQuiz,
          resultado: ''
        });

        setError(null);
        setLoading(false);
        return;
      }

      // Se não há dados offline, carregar da API
      logForm('carregando_da_api', 'formulario_ordem', { orderServiceId });
      const quizData = await fetchQuizData(orderServiceId);
      
      // Tentar carregar respostas salvas, mas não falhar se não existirem
      let savedResponses = [];
      try {
        savedResponses = await fetchSavedResponses(orderServiceId);
      } catch (error) {
        console.log('⚠️ [FORM1 FORMULÁRIO] Nenhuma resposta encontrada, continuando sem respostas salvas:', {
          orderServiceId,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        savedResponses = [];
      }

      
      // Processar respostas salvas
      const initialFormData = processSavedResponses(savedResponses);

      // Pré-carregar URLs das imagens (modificado para base64)
      const { perguntaImagens: perguntasImagensQuiz, formImagesBase64: loadedFormImagesBase64 } = await loadSavedResponseImages(savedResponses || []);
      
      // Atualizar estado das imagens base64
      setFormImagesBase64(loadedFormImagesBase64);
      
      // Console.log personalizado - Array de objetos do cache (Form1)

      logForm('carregado', 'formulario_ordem', { 
        orderServiceId, 
        questionsCount: quizData.items?.length || 0,
        savedResponsesCount: savedResponses?.length || 0,
        imagesCount: perguntasImagensQuiz.length
      });
      
      setResultado({
        ...quizData,
        formData: initialFormData,
        perguntaImagens: perguntasImagensQuiz
      });

      setError(null);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('FormularioOrdem', 'Erro ao carregar dados', { orderServiceId, error: errorMessage });
      setError(error instanceof Error ? error : new Error(String(error)));
      setResultado({ items: [], formData: {}, perguntaImagens: [], resultado: '' });
    } finally {
      setLoading(false);
    }
  };

  // Função refresh
  const refresh = async () => {
    await loadData();
  };

  // Estados locais para formulário
  const [formData, setFormData] = useState<Record<number, { text: string; selected: string | null; imagem?: File | Blob; imagens?: QuizResponseImage[]; isFromDatabase?: boolean; }>>({});
  const [submittedItems, setSubmittedItems] = useState<number[]>([]);
  const [sendingItems, setSendingItems] = useState<number[]>([]);
  const [perguntaImagens, setPerguntaImagens] = useState<PerguntaImagem[]>([]);
  
  // Hook para modo offline
  const { saveOffline, isOnline } = useOfflineMode();
  
  // Hook para sincronização de cache
  const { addSyncListener, removeSyncListener, markAsPending, clearPending } = useCacheSync();
  
  // Carregar dados na inicialização - aguardar dados offline se disponíveis
  useEffect(() => {
    if (!offlineLoading) {
      loadData();
    }
  }, [orderServiceId, offlineLoading, hasOfflineData, offlineData]);
  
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

  // Funções de manipulação do formulário - REFATORADAS
  const updateFormData = (id: number, updates: Partial<typeof formData[number]>) => {
    const newFormData = {
      ...formData,
      [id]: { ...formData[id], ...updates },
    };
    setFormData(newFormData);
    
    // Marcar como pendente para sincronização
    markAsPending(`FormularioOrdem_${orderServiceId}`);
  };

  const handleTextChange = (id: number, value: string) => {
    updateFormData(id, { text: value });
  };

  const handleSelectChange = (id: number, value: string) => {
    updateFormData(id, { selected: value });
  };

  const handleImageUpload = async (id: number, imagemUri: string) => {
    try {
      logForm('iniciando_upload_imagem', 'formulario_ordem', { orderServiceId, quizId: id });
      
      // Converter para base64
      const imageData = await createFormImageData(imagemUri, `form_${id}_${Date.now()}.jpg`);
      
      console.log('🖼️ [FormularioOrdem] Imagem convertida para base64:', {
        quizId: id,
        imageId: imageData.id,
        fileName: imageData.fileName,
        size: imageData.size,
        mimeType: imageData.mimeType,
        base64Length: imageData.base64.length
      });
      
      // Atualizar estado das imagens base64
      setFormImagesBase64(prev => {
        const newState = {
          ...prev,
          [id]: [...(prev[id] || []), imageData]
        };
        console.log('📸 [FormularioOrdem] Estado atualizado:', {
          quizId: id,
          totalImages: newState[id].length,
          allImages: Object.keys(newState).map(k => ({ quizId: k, count: newState[Number(k)].length }))
        });
        return newState;
      });
      
      // Converter para URI para exibição
      const displayUri = convertToUri(imageData.base64);
      
      // Atualizar perguntaImagens para exibição
      const newPerguntaImagens = [
        ...perguntaImagens,
        { idPergunta: id, imagemUri: displayUri }
      ];
      setPerguntaImagens(newPerguntaImagens);
      
      // Marcar como pendente para sincronização
      markAsPending(`FormularioOrdem_${orderServiceId}`);
      
      logSuccess('FormularioOrdem', 'Imagem convertida para base64', { 
        orderServiceId, 
        quizId: id, 
        imageId: imageData.id,
        size: imageData.size 
      });
      
    } catch (error) {
      logError('FormularioOrdem', 'Erro ao converter imagem', { orderServiceId, quizId: id, error });
      Alert.alert('Erro', 'Falha ao processar imagem. Tente novamente.');
    }
  };

  const handleImageDelete = (id: number, imagemUri: string) => {
    try {
      logForm('deletando_imagem', 'formulario_ordem', { orderServiceId, quizId: id });
      
      // Remover do estado das imagens base64
      setFormImagesBase64(prev => ({
        ...prev,
        [id]: (prev[id] || []).filter(img => convertToUri(img.base64) !== imagemUri)
      }));
      
      // Remover das perguntaImagens para exibição
      const newPerguntaImagens = perguntaImagens.filter(
        (pergunta) => pergunta.imagemUri !== imagemUri && pergunta.idPergunta === id
      );
      setPerguntaImagens(newPerguntaImagens);
      
      // Marcar como pendente para sincronização
      markAsPending(`FormularioOrdem_${orderServiceId}`);
      
      logSuccess('FormularioOrdem', 'Imagem deletada', { orderServiceId, quizId: id });
      
    } catch (error) {
      logError('FormularioOrdem', 'Erro ao deletar imagem', { orderServiceId, quizId: id, error });
    }
  };

  // Função para preparar dados da resposta (modificada para base64)
  const prepareResponseData = (subItemId: number) => {
    const itemToSubmit = resultado?.items.find((item) => item.id === subItemId);
    const perguntas = perguntaImagens.filter((pergunta) => pergunta.idPergunta === subItemId);
    const base64Images = formImagesBase64[subItemId] || [];
    const itemData = formData[subItemId];

    console.log('📋 [FormularioOrdem] Preparando dados para envio:', {
      subItemId,
      itemToSubmit: itemToSubmit?.id,
      perguntasCount: perguntas.length,
      base64ImagesCount: base64Images.length,
      hasValidSelection: itemData?.selected && itemData.selected.trim() !== '' && itemData.selected !== null,
      base64Images: base64Images.map(img => ({
        id: img.id,
        fileName: img.fileName,
        size: img.size,
        mimeType: img.mimeType
      }))
    });

    if (!itemToSubmit) return null;

    // Verificar se tem seleção válida antes de enviar
    if (!itemData?.selected || itemData.selected.trim() === '' || itemData.selected === '') {
      console.log('❌ [FormularioOrdem] Não é possível enviar: campo de seleção vazio');
      return null;
    }

    const responseData = {
      orderServiceId: orderServiceId,
      quizId: itemToSubmit.id,
      response: itemData.selected, // Usar valor selecionado (não mais fallback para 'N/OK')
      ArquivosUri: perguntas.map(pergunta => pergunta.imagemUri), // Para compatibilidade
      observacao: itemData.text || '',
      imagensBase64: base64Images, // NOVO: Incluir imagens base64
    };

    console.log('📤 [FormularioOrdem] Dados finais para envio:', {
      ...responseData,
      imagensBase64: responseData.imagensBase64.map(img => ({
        id: img.id,
        fileName: img.fileName,
        size: img.size,
        base64Length: img.base64.length
      }))
    });

    return responseData;
  };

  // Função para salvar resposta offline (modificada para base64)
  const saveResponseOffline = async (resposta: any) => {
    logForm('salvando_offline', 'formulario_ordem', {
      orderServiceId: resposta.orderServiceId,
      quizId: resposta.quizId
    });

    // Preparar imagens para salvar offline
    const imagensParaSalvar = resposta.imagensBase64?.map((img: ImageBase64Data) => ({
      id: img.id,
      fileName: img.fileName,
      base64: img.base64,
      mimeType: img.mimeType,
      size: img.size,
      uploadedAt: img.uploadedAt
    })) || [];

    // Salvar no cache offline
    await OfflineResponseService.saveResponse({
      orderServiceId: resposta.orderServiceId,
      quizId: resposta.quizId,
      resposta: resposta.response,
      reprovacao: false, // Campo removido - sempre false
      observacao: resposta.observacao,
      imagens: imagensParaSalvar // NOVO: Salvar com base64
    });

    // Salvar no sistema offline (manter compatibilidade)
    await saveOffline(
      resposta.orderServiceId,
      resposta.quizId,
      resposta.response,
      false, // Campo removido - sempre false
      resposta.observacao,
      resposta.ArquivosUri.filter((uri: any): uri is string => typeof uri === 'string')
    );

    setSubmittedItems((prevSubmittedItems) => [...prevSubmittedItems, resposta.quizId]);
    logQueue('adicionado', `form_${resposta.orderServiceId}_${resposta.quizId}`, 'pendente');
    logSuccess('FormularioOrdem', 'Dados salvos offline', { orderServiceId, quizId: resposta.quizId });
    Alert.alert(
      'Salvo Offline',
      'Dados salvos localmente no cache. Serão sincronizados quando a conexão for restaurada.',
      [{ text: 'OK' }]
    );
  };

  // Função para verificar se um item já tem resposta salva no banco
  const hasSavedResponse = (itemId: number): boolean => {
    const itemData = formData[itemId];
    return (itemData as any)?.isFromDatabase === true;
  };

  const handleSubmit = useCallback(async (subItemId: number) => {
    // Verificar se já foi enviado
    if (submittedItems.includes(subItemId)) {
      return;
    }

    // Verificar se já tem resposta salva no banco
    if (hasSavedResponse(subItemId)) {
      console.log('⚠️ [FormularioOrdem] Item já tem resposta salva no banco, não pode ser enviado novamente');
      return;
    }

    const resposta = prepareResponseData(subItemId);
    if (!resposta) {
      console.log('❌ [FormularioOrdem] Dados inválidos para envio');
      return;
    }

    // Marcar como enviando
    setSendingItems(prev => [...prev, subItemId]);

    logForm('enviando', 'formulario_ordem', { 
      orderServiceId, 
      questionId: resposta.quizId, 
      response: resposta.response,
      hasImages: resposta.ArquivosUri.length > 0
    });

    try {
      // Se estiver offline, salvar localmente
      if (!isOnline) {
        await saveResponseOffline(resposta);
        setSendingItems(prev => prev.filter(id => id !== subItemId));
        setSubmittedItems(prev => [...prev, subItemId]);
        return;
      }

      // Se estiver online, tentar enviar normalmente (modificado para base64)
      await submitQuizResponse(
        resposta.orderServiceId,
        resposta.quizId,
        resposta.response, // Padronizado conforme backend
        false, // reprovacao sempre false agora
        resposta.observacao,
        resposta.ArquivosUri.filter((uri): uri is string => typeof uri === 'string'),
        resposta.imagensBase64 || [] // NOVO: Incluir imagens base64
      );
      
      // Marcar como enviado
      setSendingItems(prev => prev.filter(id => id !== subItemId));
      setSubmittedItems(prev => [...prev, subItemId]);
      logSuccess('FormularioOrdem', 'Dados enviados online', { orderServiceId, quizId: resposta.quizId });
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('FormularioOrdem', 'Erro ao enviar dados', { orderServiceId, quizId: resposta.quizId, error: errorMessage });
      
      // Remover do estado de enviando
      setSendingItems(prev => prev.filter(id => id !== subItemId));
      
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

        await saveResponseOffline(resposta);
        setSubmittedItems(prev => [...prev, subItemId]);
      }
    }
  }, [submittedItems, sendingItems, formData, formImagesBase64, orderServiceId, saveOffline, isOnline, hasSavedResponse]);

  // Função para verificar se um item tem dados válidos (select + foto ou comentário)
  const isItemValid = (itemId: number): boolean => {
    const itemData = formData[itemId];
    if (!itemData) return false;
    
    // Verificar se tem seleção válida (não vazia)
    const hasValidSelection = Boolean(itemData.selected && itemData.selected.trim() !== '' && itemData.selected !== '');
    
    // Verificar se tem comentário ou imagem
    const hasComment = itemData.text && itemData.text.trim() !== '';
    const hasImages = formImagesBase64[itemId] && formImagesBase64[itemId].length > 0;
    
    // Deve ter seleção E (comentário OU imagem)
    return hasValidSelection && (hasComment || hasImages);
  };

  // Função para verificar se um item pode ser enviado
  const canSubmitItem = (itemId: number): boolean => {
    // Se já tem resposta salva no banco, não pode enviar novamente
    if (hasSavedResponse(itemId)) {
      return false;
    }
    
    return isItemValid(itemId) && 
           !submittedItems.includes(itemId) && 
           !sendingItems.includes(itemId);
  };

  // Função para verificar se todas as respostas de uma seção estão preenchidas
  const isSectionComplete = (parentId: number): boolean => {
    if (!resultado) return false;
    
    const sectionItems = resultado.items.filter((item) => item.idPai === parentId);
    
    // Se não há itens na seção, não está completa
    if (sectionItems.length === 0) return false;
    
    // Verificar se todos os itens têm select preenchido E (comentário OU imagem)
    return sectionItems.every(item => {
      const formItem = formData[item.id];
      const hasSelect = formItem?.selected && formItem.selected.trim() !== '';
      const hasComment = formItem?.text && formItem.text.trim() !== '';
      const hasImages = formImagesBase64[item.id] && formImagesBase64[item.id].length > 0;
      
      return hasSelect && (hasComment || hasImages);
    });
  };

  // Função para converter Base64 ou ID para URL válida (copiada do Procedimento)
  const convertToValidImageUrl = (imageData: string): string => {
    console.log('🔄 [FormularioOrdem] convertToValidImageUrl input:', imageData);
    
    // Se já é uma URL válida (http/https/data), retornar diretamente
    if (imageData.startsWith('http://') || imageData.startsWith('https://') || imageData.startsWith('data:')) {
      console.log('✅ [FormularioOrdem] URL já válida:', imageData);
      return imageData;
    }
    
    // Se é Base64, adicionar prefixo data:image
    if (imageData.startsWith('/9j/') || imageData.startsWith('iVBORw0KGgo') || imageData.startsWith('UklGR')) {
      const result = `data:image/jpeg;base64,${imageData}`;
      console.log('✅ [FormularioOrdem] Convertido Base64:', result.substring(0, 50) + '...');
      return result;
    }
    
    // Se é apenas um ID, construir URL da API (usando a mesma base URL do api.ts)
    if (imageData.length > 20 && !imageData.includes('/')) {
      const result = `https://localhost:7210/api/storage/image/${imageData}`;
      console.log('✅ [FormularioOrdem] Convertido ID para URL:', result);
      return result;
    }
    
    // Fallback: retornar como está
    console.log('⚠️ [FormularioOrdem] Fallback - retornando como está:', imageData);
    return imageData;
  };

  // Função para obter imagens de um item específico (similar ao Procedimento)
  const getItemImages = (itemId: number): string[] => {
    // Primeiro, tentar pegar imagens do formData (imagens novas)
    const formItem = formData[itemId];
    const formImages = formItem?.imagens || [];
    
    // Depois, pegar imagens salvas do banco (perguntaImagens)
    const savedImages = perguntaImagens
      .filter(img => img.idPergunta === itemId)
      .map(img => img.imagemUri)
      .filter(uri => uri !== ''); // Filtrar URIs vazias
    
    console.log('🖼️ [FormularioOrdem] getItemImages debug:', {
      itemId,
      formImagesCount: formImages.length,
      savedImagesCount: savedImages.length,
      formImages: formImages,
      savedImages: savedImages
    });
    
    // Se há imagens novas no formulário, usar apenas elas (prioridade)
    // Se não há imagens novas, usar as salvas do banco
    if (formImages.length > 0) {
      // Mapear corretamente as imagens do formData (QuizResponseImage[])
      const mappedImages = formImages.map(img => {
        if (typeof img === 'string') {
          return img;
        } else if (img && typeof img === 'object') {
          // Se é um QuizResponseImage, usar o campo 'url'
          if ('url' in img && typeof img.url === 'string') {
            return img.url;
          }
          // Fallback para outros campos possíveis
          const uri = (img as any).url || (img as any).uri || (img as any).base64;
          if (uri && typeof uri === 'string') {
            return uri;
          }
          // Se não conseguir extrair URI, tentar converter o objeto para string
          return String(img);
        }
        return '';
      }).filter(img => img !== '' && typeof img === 'string');
      
      console.log('🖼️ [FormularioOrdem] Usando formImages (antes da conversão):', mappedImages);
      
      // Converter IDs para URLs válidas (como no Procedimento)
      const convertedImages = mappedImages.map(convertToValidImageUrl);
      console.log('🖼️ [FormularioOrdem] Usando formImages (após conversão):', convertedImages);
      return convertedImages;
    }
    
    const result = savedImages.filter((img): img is string => img !== '');
    console.log('🖼️ [FormularioOrdem] Usando savedImages (antes da conversão):', result);
    
    // Converter IDs para URLs válidas (como no Procedimento)
    const convertedSavedImages = result.map(convertToValidImageUrl);
    console.log('🖼️ [FormularioOrdem] Usando savedImages (após conversão):', convertedSavedImages);
    return convertedSavedImages;
  };

  if (loading) return <Text>Carregando dados...</Text>;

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
                      <Text style={styles.label}>Verificação:</Text>
                      <Select
                        value={formData[subItem.id]?.selected || null}
                        onChange={(value) => handleSelectChange(subItem.id, String(value))}
                        options={[
                          { label: 'Selecione...', value: '' },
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
                      
                      {/* Image Uploader */}
                      <ImageUploader 
                        imagensUris={getItemImages(subItem.id)}
                        onUpload={(imageUri: string) => handleImageUpload(subItem.id, imageUri)} 
                        onDelete={(imageUri: string) => handleImageDelete(subItem.id, imageUri)}/>

                      {/* Mensagem de validação - TESTE COM NOVO COMPONENTE */}
                      <ValidationMessage
                        message="⚠️ Seleção, Foto ou Comentário são obrigatórios"
                        type="warning"
                        visible={!isItemValid(subItem.id) && !submittedItems.includes(subItem.id) && !hasSavedResponse(subItem.id)}
                        style={styles.validationMessage}
                        textStyle={styles.validationText}
                      />

                      {/* Botão de Enviar */}
                      <TouchableOpacity
                        style={[
                          styles.submitButton,
                          (!canSubmitItem(subItem.id) || hasSavedResponse(subItem.id) || (subItem.idPai ? isSectionComplete(subItem.idPai) : false)) && styles.submitButtonDisabled
                        ]}
                        onPress={() => handleSubmit(subItem.id)}
                        disabled={!canSubmitItem(subItem.id) || hasSavedResponse(subItem.id) || (subItem.idPai ? isSectionComplete(subItem.idPai) : false)}
                      >
                        <Text style={[
                          styles.submitButtonText,
                          (!canSubmitItem(subItem.id) || hasSavedResponse(subItem.id) || (subItem.idPai ? isSectionComplete(subItem.idPai) : false)) && styles.submitButtonTextDisabled
                        ]}>
                          {sendingItems.includes(subItem.id) 
                            ? 'Enviando...' 
                            : hasSavedResponse(subItem.id)
                              ? 'Enviado'
                              : (subItem.idPai ? isSectionComplete(subItem.idPai) : false)
                                ? 'Enviado' 
                                : submittedItems.includes(subItem.id) 
                                  ? 'Enviado' 
                                  : 'Enviar'
                          }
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
  submitButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.6,
  },
  submitButtonTextDisabled: {
    color: '#666',
  },
  // NOVO: Estilos para indicadores de base64
  convertingIndicator: {
    backgroundColor: '#e3f2fd',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
    alignItems: 'center',
  },
  convertingText: {
    color: '#1976d2',
    fontSize: 14,
    fontWeight: 'bold',
  },
  errorIndicator: {
    backgroundColor: '#ffebee',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
    alignItems: 'center',
  },
  errorText: {
    color: '#d32f2f',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default memo(FormularioOrdem);