// Versão Refatorada do Componente Procedimento com Estados EF

import React, { useEffect, useState } from 'react';
import { View, Text, Button, TextInput, StyleSheet, Alert, TouchableOpacity, Image } from 'react-native';
import { colors } from '../../assets/theme';
import ImageUploader from './ImageUploader';
import { ProcedimentoProps, QuizImageItem, PerguntaImagem } from '../types/interfaces/ProcedimentoInterfaces';
import { Response } from '../types/interfaces/ResponseInterface';
import { enviarRespostasQuiz, fetchQuizResponsesProcedimento } from '../services/responseService';
import { fetchProcedimentoQuestions, fetchQuizImageUrl } from '../services/quizService';
import { useOfflineMode } from '../hooks/useOfflineMode';
import OfflineResponseService from '../services/offlineResponseService';
import { useSmartCache } from '../hooks/useSmartCache';
import { useCacheSync } from '../context/CacheSyncContext';
import { logForm, logCache, logQueue, logError, logSuccess } from '../utils/logging/logger';

// Estados EF conforme especificação
type FormState = 'RASCUNHO' | 'ENVIADO' | 'TRAVADO';

// Interface para dados do cache
interface ProcedimentoData {
  items: QuizImageItem[];
  formData: Record<number, { comentario?: string; imagens?: string[] }>;
  perguntaImagens: PerguntaImagem[];
}

// Interface para estado do formulário
interface FormStateData {
  state: FormState;
  submittedAt?: Date;
  lockedAt?: Date;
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
    refresh,
    clearCache
  } = useSmartCache<ProcedimentoData>(
          {
        key: `procedimento_${orderServiceId}`,
        version: '1.0.1', // NOVA VERSÃO para forçar limpeza do cache
        ttl: 300000, // 5 minutos
        autoSync: false // Sincronização manual
      },
    // Função para buscar do banco
    async () => {
      logForm('carregando', 'procedimento', { orderServiceId });
      
              try {
          // Carrega os dados das perguntas ESPECÍFICAS de Procedimentos
          const data = await fetchProcedimentoQuestions();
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
            const data = await fetchProcedimentoQuestions();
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
  const [perguntaImagens, setPerguntaImagens] = useState<PerguntaImagem[]>([]);
  
  // NOVO: Estados EF para cada seção
  const [sectionStates, setSectionStates] = useState<Record<number, FormStateData>>({});
  
  // NOVO: Flag para controlar se já inicializou os estados
  const [statesInitialized, setStatesInitialized] = useState(false);
  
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
      
      // NOVO: Sincronizar formData com perguntaImagens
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
      
      // NOVO: Inicializar estados EF baseado nas respostas existentes (APENAS NO CARREGAMENTO)
      // Só inicializa se ainda não foi inicializado
      if (!statesInitialized) {
        const initialStates: Record<number, FormStateData> = {};
        resultado.items
          .filter((item) => item.idPai === null)
          .forEach((parent) => {
            // Verificar se TODOS os itens desta seção têm respostas DO BANCO
            const sectionItems = resultado.items.filter((item) => item.idPai === parent.id);
            const allItemsHaveResponses = sectionItems.every((item) => {
              // CORREÇÃO: Só considerar como "enviado" se veio do banco (não do cache local)
              const hasResponse = newFormData[item.id]?.comentario && newFormData[item.id].comentario.trim().length > 0;
              // TODO: Implementar verificação se veio do banco vs cache local
              // Por enquanto, sempre considerar como RASCUNHO para evitar bloqueio indevido
              return false; // Forçar RASCUNHO até implementar verificação correta
            });
            
            // Se todos têm respostas → ENVIADO, senão → RASCUNHO
            initialStates[parent.id] = { 
              state: allItemsHaveResponses ? 'TRAVADO' : 'RASCUNHO' 
            };
            
            // DEBUG: Log do estado da seção
            console.log(`🔍 [ESTADO SECAO] ${parent.pergunta}:`, {
              totalItems: sectionItems.length,
              itemsWithResponses: sectionItems.filter(item => 
                newFormData[item.id]?.comentario && newFormData[item.id].comentario.trim().length > 0
              ).length,
              allItemsHaveResponses,
              finalState: allItemsHaveResponses ? 'TRAVADO' : 'RASCUNHO'
            });
          });
        
        setSectionStates(initialStates);
        setStatesInitialized(true);
        console.log('🆕 [ESTADO] Inicializando estados pela primeira vez');
      } else {
        console.log('🔒 [ESTADO] Estados já inicializados, mantendo estados manuais');
      }
    }
  }, [resultado, statesInitialized]);

  // Adicionar listener de sincronização
  useEffect(() => {
    const componentId = `Procedimento_${orderServiceId}`;
    
    // NOVO: Função de sincronização completa que será chamada pelo header
    const syncCallback = async () => {
      logForm('sincronização', 'procedimento', { orderServiceId, trigger: 'header' });
      try {
        console.log('🔄 [SYNC] Iniciando sincronização completa...');
        
        // 1. LIMPAR todo o cache
        console.log('🗑️ [SYNC] Limpando cache...');
        await clearCache();
        
        // 2. RESETAR estados para permitir nova inicialização
        console.log('🔄 [SYNC] Resetando estados...');
        setStatesInitialized(false);
        setSectionStates({});
        
        // 3. CHAMAR APIs e preencher forms
        console.log('📡 [SYNC] Buscando dados do banco...');
        await refresh();
        
        // 4. PREENCHER cache com dados do banco
        console.log('💾 [SYNC] Cache atualizado com dados do banco');
        
        logForm('sincronizado', 'procedimento', { orderServiceId });
        console.log('✅ [SYNC] Sincronização completa finalizada');
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        logError('Procedimento', 'Erro na sincronização', { orderServiceId, error: errorMessage });
        console.error('❌ [SYNC] Erro na sincronização:', errorMessage);
      }
    };

    // Registrar listener
    addSyncListener(componentId, syncCallback);

    // Cleanup: remover listener quando componente for desmontado
    return () => {
      removeSyncListener(componentId);
    };
  }, [orderServiceId]); // Removidas dependências que causavam loops

  // NOVO: Função para validar seção pode ser enviada
  const canSubmitSection = (parentId: number): boolean => {
    if (!resultado) return false;
    
    const sectionItems = resultado.items.filter((item) => item.idPai === parentId);
    if (sectionItems.length === 0) return false;
    
    // Regra EF: Foto OU comentário obrigatório para cada item
    return sectionItems.every((item) => {
      const formItem = formData[item.id];
      const hasComment = formItem?.comentario && formItem.comentario.trim().length > 0;
      const hasImages = formItem?.imagens && formItem.imagens.length > 0;
      
      return hasComment || hasImages;
    });
  };

  // NOVO: Função para obter estado visual da seção
  const getSectionStateInfo = (parentId: number) => {
    const stateData = sectionStates[parentId];
    if (!stateData) return { canEdit: true, buttonText: 'Enviar', buttonStyle: styles.submitButton, state: 'RASCUNHO' as FormState };
    
    switch (stateData.state) {
      case 'RASCUNHO':
        return { 
          canEdit: true, 
          buttonText: 'Enviar', 
          buttonStyle: styles.submitButton,
          isValid: canSubmitSection(parentId),
          state: 'RASCUNHO' as FormState
        };
      case 'ENVIADO':
        return { 
          canEdit: false, 
          buttonText: 'Enviando...', 
          buttonStyle: styles.submitButtonSending,
          isValid: true,
          state: 'ENVIADO' as FormState
        };
      case 'TRAVADO':
        return { 
          canEdit: false, 
          buttonText: 'Enviado', 
          buttonStyle: styles.submitButtonSent,
          isValid: true,
          state: 'TRAVADO' as FormState
        };
      default:
        return { canEdit: true, buttonText: 'Enviar', buttonStyle: styles.submitButton, state: 'RASCUNHO' as FormState };
    }
  };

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

      // NOVO: Atualizar estado EF para ENVIADO
      setSectionStates(prev => ({
        ...prev,
        [parentId]: { 
          state: 'ENVIADO', 
          submittedAt: new Date() 
        }
      }));

      logQueue('adicionado', `procedimento_${orderServiceId}_${parentId}`, 'pendente');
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

    // NOVO: Validar se pode enviar
    if (!canSubmitSection(parentId)) {
      Alert.alert(
        'Campos Obrigatórios',
        'Para cada item é obrigatório ter uma foto OU um comentário preenchido.',
        [{ text: 'OK' }]
      );
      return;
    }

    try {
      const respostas = createSectionResponses(parentId);
      
      if (respostas.length === 0) {
        Alert.alert('Aviso', 'Nenhuma resposta para enviar nesta seção.');
        return;
      }

      // NOVO: Atualizar estado para ENVIADO
      setSectionStates(prev => ({
        ...prev,
        [parentId]: { 
          state: 'ENVIADO', 
          submittedAt: new Date() 
        }
      }));

      logForm('enviando', 'procedimento_secao', { 
        orderServiceId, 
        parentId, 
        responsesCount: respostas.length 
      });

      // Se estiver offline, salvar localmente
      if (!isOnline) {
        await saveSectionOffline(parentId);
        return;
      }

      // Se estiver online, tentar enviar normalmente
      await enviarRespostasQuiz(orderServiceId, respostas);
      
      // NOVO: Atualizar estado para TRAVADO após sucesso
      setSectionStates(prev => ({
        ...prev,
        [parentId]: { 
          state: 'TRAVADO', 
          submittedAt: prev[parentId]?.submittedAt,
          lockedAt: new Date()
        }
      }));

      logSuccess('Procedimento', 'Dados enviados online', { orderServiceId, parentId });
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('Procedimento', 'Erro ao enviar dados', { orderServiceId, parentId, error: errorMessage });
      
      // NOVO: Voltar para RASCUNHO em caso de erro
      setSectionStates(prev => ({
        ...prev,
        [parentId]: { state: 'RASCUNHO' }
      }));
      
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

        await saveSectionOffline(parentId);
      }
    }
  };

  const handleImageUpload = (itemId: number, imagemUri: string) => {
    console.log("Upload de imagem:", { itemId, imagemUri });
    
    // NOVO: Atualizar perguntaImagens (para renderização) - ADICIONAR à lista existente
    setPerguntaImagens((prev) => [
      ...prev,  // Manter todas as imagens existentes
      { idPergunta: itemId, imagemUri },  // Adicionar a nova
    ]);
    
    // NOVO: Atualizar formData com a nova imagem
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
    
    console.log("Estado atualizado de perguntaImagens após upload:", perguntaImagens);
  };

  const handleImageDelete = (itemId: number, imageUri: string) => {
    console.log("=== DEBUG DELETE ===");
    console.log("Deletando imagem:", { itemId, imageUri });
    console.log("formData ANTES:", JSON.stringify(formData[itemId], null, 2));
    
    // NOVO: Atualizar perguntaImagens (para renderização)
    setPerguntaImagens((prevPerguntaImagens) =>
      prevPerguntaImagens.filter((pergunta) => pergunta.imagemUri !== imageUri && pergunta.idPergunta === itemId)
    );
    
    // NOVO: Atualizar formData removendo a imagem
    setFormData((prev) => {
      const currentItem = prev[itemId];
      if (!currentItem) {
        console.log("Item não encontrado no formData");
        return prev;
      }
      
      const newImagens = (currentItem.imagens || []).filter(img => img !== imageUri);
      console.log("Imagens ANTES:", currentItem.imagens);
      console.log("Imagens DEPOIS:", newImagens);
      
      const newFormData = {
        ...prev,
        [itemId]: {
          ...currentItem,
          imagens: newImagens
        }
      };
      
      console.log("formData DEPOIS:", JSON.stringify(newFormData[itemId], null, 2));
      return newFormData;
    });
    
    console.log("=== FIM DEBUG DELETE ===");
  };

  // NOVO: Função para renderizar validação visual
  const renderValidationIndicator = (itemId: number) => {
    const formItem = formData[itemId];
    const hasComment = formItem?.comentario && formItem.comentario.trim().length > 0;
    const hasImages = formItem?.imagens && formItem.imagens.length > 0;
    const isValid = hasComment || hasImages;
    
    if (!isValid) {
      return (
        <Text style={styles.validationError}>
          ⚠️ Foto OU comentário obrigatório
        </Text>
      );
    }
    
    return null;
  };

  // NOVO: Função para obter imagens de um item específico
  const getItemImages = (itemId: number): string[] => {
    const formItem = formData[itemId];
    const images = formItem?.imagens || [];
    console.log(`getItemImages(${itemId}):`, images);
    return images;
  };

  // NOVO: Forçar re-render quando formData mudar
  useEffect(() => {
    console.log("formData mudou, forçando re-render");
  }, [formData]);

  // REMOVIDO: Função para renderizar galeria de fotos de um item (não é mais necessária)

  const renderItems = (parentId: number) => {
    if (!resultado) return null;
    
    const parentItems = resultado.items.filter((item) => item.idPai === parentId);
    if (parentItems.length === 0) return null;

    const sectionState = getSectionStateInfo(parentId);

    return (
      <View style={styles.itemContainer}>
        {parentItems.map((item) => (
          <View key={item.id} style={styles.item}>
            <Text style={styles.question}>{item.pergunta}</Text>
            <TextInput
              style={[
                styles.input,
                !sectionState.canEdit && styles.inputDisabled
              ]}
              placeholder="Digite um comentário"
              value={formData[item.id]?.comentario || ''}
              onChangeText={(text) => {
                if (!sectionState.canEdit) return; // Bloquear edição se travado
                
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
              editable={sectionState.canEdit}
            />
            
            {/* NOVO: Indicador de validação */}
            {renderValidationIndicator(item.id)}
            
            <ImageUploader
              imagensUris={getItemImages(item.id)}
              onUpload={(imageUri: string) => {
                if (!sectionState.canEdit) return; // Bloquear upload se travado
                handleImageUpload(item.id, imageUri);
              }}
              onDelete={(imageUri: string) => {
                if (!sectionState.canEdit) return; // Bloquear delete se travado
                handleImageDelete(item.id, imageUri);
              }}
            />

            {/* NOVO: Debug do que está sendo passado */}
            {(() => {
              console.log(`DEBUG: ImageUploader para item ${item.id}:`, {
                imagensUris: getItemImages(item.id),
                canEdit: sectionState.canEdit
              });
              return null;
            })()}

            {/* REMOVIDO: Galeria de fotos duplicada */}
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
        .map((parent) => {
          const sectionState = getSectionStateInfo(parent.id);
          
          return (
            <View key={parent.id} style={styles.section}>
              <Text style={styles.sectionTitle}>{parent.pergunta}</Text>
              {renderItems(parent.id)}
              
              {/* NOVO: Botão com estados EF */}
              <TouchableOpacity
                style={[
                  sectionState.buttonStyle,
                  !sectionState.isValid && styles.submitButtonDisabled
                ]}
                onPress={() => handleSectionSubmit(parent.id)}
                disabled={!sectionState.canEdit || !sectionState.isValid}
              >
                <Text style={styles.submitButtonText}>
                  {sectionState.buttonText}
                </Text>
              </TouchableOpacity>
              
              {/* NOVO: Indicador de estado */}
              {sectionState.state === 'TRAVADO' && (
                <View style={styles.stateIndicator}>
                  <Text style={styles.stateIndicatorText}>
                    ✅ Formulário enviado e travado
                  </Text>
                </View>
              )}
            </View>
          );
        })}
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
  inputDisabled: {
    backgroundColor: '#f5f5f5',
    color: '#999',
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
  submitButtonSending: {
    backgroundColor: '#ffa500', // Laranja para "enviando"
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  submitButtonSent: {
    backgroundColor: '#28a745', // Verde para "enviado"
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
  validationError: {
    color: '#dc3545', // Vermelho para erro
    fontSize: 12,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  stateIndicator: {
    backgroundColor: '#d4edda', // Verde claro para sucesso
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
    alignItems: 'center',
  },
  stateIndicatorText: {
    color: '#155724', // Verde escuro para texto
    fontSize: 14,
    fontWeight: '500',
  },

});

export default Procedimento;
