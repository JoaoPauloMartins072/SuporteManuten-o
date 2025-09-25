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
import { fetchProcedimentoQuestions } from '../services/quizService';

// Hooks
import { useOfflineData } from '../hooks/useOfflineData';
import { useImageBase64 } from '../hooks/useImageBase64';
import { useCacheSync } from '../context/CacheSyncContext';

// Utilitários
import { logForm, logError, logSuccess } from '../utils/logging/logger';

const Procedimento: React.FC<ProcedimentoProps> = ({ orderServiceId }) => {
  const [resultado, setResultado] = useState<{ 
    items: QuizImageItem[]; 
    formData: Record<number, { comentario?: string; imagens?: string[]; createdAt?: string; updatedAt?: string }>; 
    perguntaImagens: PerguntaImagem[] 
  }>({ items: [], formData: {}, perguntaImagens: [] });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [submittedSections, setSubmittedSections] = useState<number[]>([]);
  const [sendingSections, setSendingSections] = useState<number[]>([]);
  const [procedimentoImagesBase64, setProcedimentoImagesBase64] = useState<Record<number, ImageBase64Data[]>>({});

  // Hooks
  const { isAvailable: hasOfflineData, data: offlineData } = useOfflineData(orderServiceId);
  const { convertToUri, createFormImageData } = useImageBase64();
  const { addSyncListener, removeSyncListener } = useCacheSync();

  // Carregar dados
  const loadData = async () => {
    try {
      setLoading(true);
      logForm('carregando', 'procedimento', { orderServiceId });

      let items: QuizImageItem[] = [];
      let formData: Record<number, any> = {};

      // Usar dados offline se disponíveis
      if (hasOfflineData && offlineData) {
        const data = offlineData.procedimentoQuestions;
        items = data.items || [];
        
        const savedResponses = offlineData.savedResponses || [];
        formData = savedResponses.reduce((acc: Record<number, any>, response: any) => {
          acc[response.quizReportId] = {
            comentario: response.observacao || undefined,
            imagens: response.imagens?.map((img: any) => String(img.id)) || [],
            createdAt: response.createdAt,
            updatedAt: response.updatedAt
          };
          return acc;
        }, {});
      } else {
        // Carregar da API
        const data = await fetchProcedimentoQuestions();
        items = data.items || [];
        
        // Carregar respostas salvas
        try {
          const responses = await fetchQuizResponsesProcedimento(orderServiceId);
          formData = responses.reduce((acc: Record<number, any>, response: Response) => {
            acc[response.quizReportId] = {
              comentario: response.observacao || undefined,
              imagens: response.imagens?.map((img: any) => String(img.id)) || [],
              createdAt: response.createdAt,
              updatedAt: response.updatedAt
            };
            return acc;
          }, {});
      } catch (responseError) {
          console.error('❌ [Procedimento] Erro ao carregar respostas:', responseError);
        }
      }

      setResultado({ items, formData, perguntaImagens: [] });
      setError(null);
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      setError(new Error(errorMessage));
      logError('Procedimento', 'Erro ao carregar dados', { orderServiceId, error: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  // Criar respostas para envio
  const createSectionResponses = (parentId: number) => {
    return resultado.items
      .filter(item => item.idPai === parentId)
      .map(item => {
        const formItem = resultado.formData[item.id];
        const base64Images = procedimentoImagesBase64[item.id] || [];
        const arquivosUri = base64Images.map(img => convertToUri(img.base64));
        
        return {
          quizReportId: item.id,
          observacao: formItem?.comentario || '',
          imagens: formItem?.imagens || [],
          imagensBase64: base64Images,
          arquivosUri: arquivosUri
        };
      });
  };

  // Enviar seção
  const sendSection = async (parentId: number) => {
    try {
      setSendingSections(prev => [...prev, parentId]);
      
      const respostas = createSectionResponses(parentId);
      if (respostas.length === 0) {
        Alert.alert('Aviso', 'Nenhuma resposta para enviar nesta seção.');
        return;
      }

      // Preparar dados para envio
        const respostasParaEnviar = respostas.map(resposta => ({
          quizReportId: resposta.quizReportId,
          observacao: resposta.observacao || '',
        arquivos: resposta.arquivosUri || []
        }));
        
        await enviarRespostasQuiz(orderServiceId, respostasParaEnviar);

      setSendingSections(prev => prev.filter(id => id !== parentId));
      setSubmittedSections(prev => [...prev, parentId]);

      logSuccess('Procedimento', 'Dados enviados com sucesso', { orderServiceId, parentId });
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('Procedimento', 'Erro ao enviar dados', { orderServiceId, parentId, error: errorMessage });
      
      setSendingSections(prev => prev.filter(id => id !== parentId));
      Alert.alert('Erro', 'Falha ao enviar dados. Tente novamente.');
    }
  };

  // Adicionar imagem
  const handleAddImage = async (itemId: number, imagemUri: string) => {
    try {
      logForm('iniciando_upload_imagem', 'procedimento', { orderServiceId, quizId: itemId });

      const imageData = await createFormImageData(imagemUri, `procedimento_${itemId}_${Date.now()}.jpg`);

      setProcedimentoImagesBase64(prev => ({
          ...prev,
          [itemId]: [...(prev[itemId] || []), imageData]
      }));

      const displayUri = convertToUri(imageData.base64);

      setResultado(prev => ({
        ...prev,
        perguntaImagens: [
          ...prev.perguntaImagens.filter(img => img.idPergunta !== itemId),
        { idPergunta: itemId, imagemUri: displayUri }
        ]
      }));

      logSuccess('Procedimento', 'Imagem adicionada com sucesso', { orderServiceId, quizId: itemId });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('Procedimento', 'Erro ao adicionar imagem', { orderServiceId, quizId: itemId, error: errorMessage });
      Alert.alert('Erro', 'Falha ao adicionar imagem. Tente novamente.');
    }
  };

  // Atualizar comentário
  const handleUpdateComment = (itemId: number, comentario: string) => {
    setResultado(prev => ({
        ...prev,
      formData: {
        ...prev.formData,
        [itemId]: {
          ...prev.formData[itemId],
          comentario
        }
      }
    }));
  };

  // Efeitos
  useEffect(() => {
    loadData();
  }, [orderServiceId]);

  useEffect(() => {
    const handleSync = () => {
      if (hasOfflineData) {
        loadData();
      }
    };

    addSyncListener('procedimento_sync', handleSync);
    return () => removeSyncListener('procedimento_sync');
  }, [hasOfflineData]);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Carregando procedimentos...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Erro: {error.message}</Text>
        <Button title="Tentar Novamente" onPress={loadData} />
      </View>
    );
  }

  // Agrupar itens por seção (idPai)
  const sections = resultado.items.reduce((acc, item) => {
    const parentId = item.idPai || 0;
    if (!acc[parentId]) {
      acc[parentId] = [];
    }
    acc[parentId].push(item);
    return acc;
  }, {} as Record<number, QuizImageItem[]>);

  return (
    <View style={styles.container}>
      {Object.entries(sections).map(([parentIdStr, items]) => {
        const parentId = Number(parentIdStr);
        const isSubmitted = submittedSections.includes(parentId);
        const isSending = sendingSections.includes(parentId);
        
        return (
          <View key={parentId} style={styles.section}>
            <Text style={styles.sectionTitle}>
              Seção {parentId}
            </Text>
            
            {items.map(item => (
              <View key={item.id} style={styles.itemContainer}>
                <Text style={styles.itemTitle}>{item.pergunta}</Text>
                
                <TextInput
                  style={styles.commentInput}
                  placeholder="Comentário (opcional)"
                  value={resultado.formData[item.id]?.comentario || ''}
                  onChangeText={(text) => handleUpdateComment(item.id, text)}
                  multiline
                />
                
                <ImageUploader
                  onUpload={(uri: string) => handleAddImage(item.id, uri)}
                  onDelete={(uri: string) => {
                    // Implementar remoção de imagem se necessário
                    console.log('Remover imagem:', uri);
                  }}
                  imagensUris={resultado.perguntaImagens
                    .filter(img => img.idPergunta === item.id)
                    .map(img => img.imagemUri)
                  }
                />
              </View>
            ))}

            <TouchableOpacity
              style={[
                styles.sendButton,
                isSending && styles.sendButtonDisabled,
                isSubmitted && styles.sendButtonSubmitted
              ]}
              onPress={() => sendSection(parentId)}
              disabled={isSending || isSubmitted}
            >
              <Text style={styles.sendButtonText}>
                {isSending ? 'Enviando...' : 
                 isSubmitted ? 'Enviado' : 'Enviar Seção'}
              </Text>
            </TouchableOpacity>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    textAlign: 'center',
    fontSize: 16,
    color: colors.primary,
    marginTop: 50,
  },
  errorText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#f44336',
    marginTop: 50,
  },
  section: {
    backgroundColor: '#fff',
    marginBottom: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 16,
  },
  itemContainer: {
    marginBottom: 16,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  commentInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    marginBottom: 12,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  sendButton: {
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
  sendButtonSubmitted: {
    backgroundColor: '#4CAF50',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default memo(Procedimento);