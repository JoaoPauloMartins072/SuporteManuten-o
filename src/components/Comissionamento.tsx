import React, { useEffect, useState } from 'react';
import { View, Button, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Select from './Select';
import { colors } from '../../assets/theme';
import { ComissionamentoProps } from '../types/interfaces/ComissionamentoPropsInterfaces';
import { fetchComissionamentoResponses, enviarRespostasComissionamento } from '../services/responseService';
import { fetchQuizImages } from '../services/quizService';
import { QuizImageItem } from '../types/interfaces/ProcedimentoInterfaces';
import { useOfflineMode } from '../hooks/useOfflineMode';
import OfflineResponseService from '../services/offlineResponseService';
import { useSmartCache } from '../hooks/useSmartCache';
import { useCacheSync } from '../context/CacheSyncContext';
import { logForm, logCache, logError, logSuccess } from '../utils/logging/logger';

// Interface para dados do cache
interface ComissionamentoData {
  items: QuizImageItem[];
  formData: { [key: number]: string };
}

const Comissionamento: React.FC<ComissionamentoProps> = ({ orderServiceId }) => {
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
  } = useSmartCache<ComissionamentoData>(
    {
      key: `comissionamento_${orderServiceId}`,
      version: '1.0.0',
      ttl: 300000, // 5 minutos
      autoSync: false // Sincronização manual
    },
    // Função para buscar do banco
    async () => {
      logForm('carregando', 'comissionamento', { orderServiceId });
      
      try {
        // Carrega os dados das perguntas
        logForm('buscando_quiz', 'comissionamento', { orderServiceId });
        const quizData = await fetchQuizImages();
        const items = quizData.items || [];

        // Console.log personalizado - Array de objetos das perguntas (Form2)
        console.log('📋 [FORM2 COMISSIONAMENTO] Perguntas do banco:', items.map(item => ({
          id: item.id,
          pergunta: item.pergunta,
          idPai: item.idPai
        })));
        
        logForm('quiz_carregado', 'comissionamento', { 
          orderServiceId, 
          itemsCount: items.length,
          items: items.map(item => ({ id: item.id, idPai: item.idPai, pergunta: item.pergunta }))
        });

        // Carrega as respostas do backend
        logForm('buscando_respostas', 'comissionamento', { orderServiceId });
        const savedResponses = await fetchComissionamentoResponses(orderServiceId);

        // Console.log personalizado - Array de objetos das respostas (Form2)
        console.log('📋 [FORM2 COMISSIONAMENTO] Respostas do banco:', Object.entries(savedResponses || {}).map(([id, resposta]) => ({
          id: parseInt(id),
          resposta: resposta
        })));
        
        logForm('respostas_carregadas', 'comissionamento', { 
          orderServiceId, 
          responsesCount: savedResponses ? Object.keys(savedResponses).length : 0,
          responses: savedResponses
        });

        // Comissionamento não precisa salvar no cache offline (é um objeto, não array)
        logCache('comissionamento_respostas', 'comissionamento_respostas', { 
          orderServiceId, 
          responsesCount: savedResponses ? Object.keys(savedResponses).length : 0,
          note: 'Comissionamento usa formato de objeto, não array'
        });

        // Formatar respostas
        const formData = savedResponses || {};

        // Console.log personalizado - Array de objetos do cache (Form2)
        console.log('📱 [FORM2 COMISSIONAMENTO] Cache (perguntas e respostas):', {
          perguntas: items.map(item => ({
            id: item.id,
            pergunta: item.pergunta,
            idPai: item.idPai
          })),
          respostas: Object.entries(formData).map(([id, resposta]) => ({
            id: parseInt(id),
            resposta: resposta
          }))
        });

        logForm('carregado', 'comissionamento', { 
          orderServiceId, 
          questionsCount: items.length,
          responsesCount: Object.keys(formData).length
        });

        return {
          items,
          formData
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        logError('Comissionamento', 'Erro ao carregar dados online', { orderServiceId, error: errorMessage });

        // Console.log personalizado - Erro (Form2)
        console.log('❌ [FORM2 COMISSIONAMENTO] Erro ao renderizar conteúdo do backend:', {
          error: errorMessage,
          orderServiceId,
          timestamp: new Date().toISOString()
        });

        // Se falhar online, carrega do cache offline
        logCache('carregando_offline', 'comissionamento', { orderServiceId });
        const cachedResponses = await OfflineResponseService.getResponses(orderServiceId);
        
        if (cachedResponses) {
          logCache('encontrado_offline', 'comissionamento', { 
            orderServiceId, 
            responsesCount: cachedResponses.length 
          });
          
          // Converter formato do cache
          const formData = cachedResponses.reduce<{ [key: number]: string }>(
            (acc, response) => {
              acc[response.quizId] = response.resposta || 'N/OK';
              return acc;
            },
            {}
          );

          // Buscar dados do quiz do cache offline
          const quizData = await fetchQuizImages();
          const items = quizData.items || [];

          return {
            items,
            formData
          };
        } else {
          logCache('nada_encontrado', 'comissionamento', { orderServiceId });
          return {
            items: [],
            formData: {}
          };
        }
      }
    }
  );

  // Estados locais para formulário
  const [formData, setFormData] = useState<{ [key: number]: string }>({});
  const [submittedItems, setSubmittedItems] = useState<number[]>([]);
  const [saveStatus, setSaveStatus] = useState<Record<number, boolean>>({});
  
  // Hook para modo offline
  const { saveOffline, isOnline } = useOfflineMode();
  
  // Hook para sincronização de cache
  const { addSyncListener, removeSyncListener, markAsPending } = useCacheSync();
  
  const colors = {
    primary: '#000',
    secondary: '#fff',
    success: '#0f0', // Adiciona sucesso
  };
  
  // Sincronizar dados do cache quando carregados
  useEffect(() => {
    if (resultado) {
      logCache('dados_sincronizados', 'comissionamento', { 
        orderServiceId, 
        itemsCount: resultado.items?.length || 0 
      });
      
      setFormData(resultado.formData || {});
    }
  }, [resultado]);

  // Adicionar listener de sincronização
  useEffect(() => {
    const componentId = `Comissionamento_${orderServiceId}`;
    
    // Função de sincronização que será chamada pelo header
    const syncCallback = async () => {
      logForm('sincronização', 'comissionamento', { orderServiceId, trigger: 'header' });
      try {
        // Atualizar cache com dados do banco
        await refresh();
        logForm('sincronizado', 'comissionamento', { orderServiceId });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        logError('Comissionamento', 'Erro na sincronização', { orderServiceId, error: errorMessage });
      }
    };

    // Registrar listener
    addSyncListener(componentId, syncCallback);

    // Cleanup: remover listener quando componente for desmontado
    return () => {
      removeSyncListener(componentId);
    };
  }, [orderServiceId]); // Removidas dependências que causavam loops


  const handleValueChange = (itemId: number, value: string) => {
    const newFormData = {
      ...formData,
      [itemId]: value,
    };
    setFormData(newFormData);
    
    // Atualizar cache com dados modificados
    if (resultado) {
      updateCache({
        ...resultado,
        formData: newFormData
      });
      
      // Marcar como pendente para sincronização
      markAsPending(`Comissionamento_${orderServiceId}`);
    }
  };

  // Função para criar respostas da seção
  const createSectionResponses = (sectionId: number) => {
    const sectionItems = resultado?.items.filter(item => item.idPai === sectionId) || [];
    const sectionResponses: { [key: number]: string } = {};
    
    // Coletar respostas da seção
    sectionItems.forEach(item => {
      if (formData[item.id]) {
        sectionResponses[item.id] = formData[item.id];
      }
    });

    return { sectionItems, sectionResponses };
  };

  // Função para salvar respostas offline
  const saveSectionOffline = async (sectionId: number) => {
    const { sectionResponses } = createSectionResponses(sectionId);
    
    if (Object.keys(sectionResponses).length === 0) {
      Alert.alert('Aviso', 'Nenhuma resposta para enviar nesta seção.');
      return false;
    }

    logForm('salvando_offline', 'comissionamento_secao', {
      orderServiceId,
      sectionId
    });

    try {
      // Salvar no cache offline
      const responsesArray = Object.entries(sectionResponses).map(([quizId, resposta]) => ({
        orderServiceId,
        quizId: parseInt(quizId),
        resposta,
        reprovacao: false,
        observacao: `Comissionamento: ${resposta}`,
        imagens: []
      }));
      await OfflineResponseService.saveResponses(orderServiceId, responsesArray);
      
      // Salvar no sistema offline para sincronização futura
      for (const [quizId, resposta] of Object.entries(sectionResponses)) {
        await saveOffline(
          orderServiceId,
          parseInt(quizId),
          resposta,
          false,
          '',
          []
        );
      }

      setSaveStatus(prev => ({ ...prev, [sectionId]: true }));
      logCache('adicionado', `comissionamento_${orderServiceId}_${sectionId}`, { status: 'pendente' });
      logSuccess('Comissionamento', 'Dados salvos offline', { orderServiceId, sectionId });
      
      Alert.alert(
        'Salvo Offline',
        'Dados salvos localmente no cache. Serão sincronizados quando a conexão for restaurada.',
        [{ text: 'OK' }]
      );
      
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('Comissionamento', 'Erro ao salvar offline', { orderServiceId, sectionId, error: errorMessage });
      Alert.alert('Erro', 'Falha ao salvar dados offline.');
      return false;
    }
  };

  const handleSectionSubmit = async (sectionId: number) => {
    try {
      const { sectionResponses } = createSectionResponses(sectionId);
      
      if (Object.keys(sectionResponses).length === 0) {
        Alert.alert('Aviso', 'Nenhuma resposta para enviar nesta seção.');
        return;
      }

      logForm('enviando', 'comissionamento_secao', { 
        orderServiceId, 
        sectionId, 
        responsesCount: Object.keys(sectionResponses).length 
      });

      // Se estiver offline, salvar localmente
      if (!isOnline) {
        await saveSectionOffline(sectionId);
        return;
      }

      // Se estiver online, tentar enviar normalmente
      await enviarRespostasComissionamento(orderServiceId, sectionResponses);
      setSaveStatus(prev => ({ ...prev, [sectionId]: true }));
      logSuccess('Comissionamento', 'Dados enviados online', { orderServiceId, sectionId });
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('Comissionamento', 'Erro ao enviar dados', { orderServiceId, sectionId, error: errorMessage });
      
      // Se falhou online, tentar salvar offline
      if (isOnline) {
        logForm('falha_online', 'comissionamento_secao', {
          orderServiceId,
          sectionId
        });

        Alert.alert(
          'Falha na Conexão',
          'Tentando salvar dados offline...',
          [{ text: 'OK' }]
        );

        await saveSectionOffline(sectionId);
      }
    }
  };



  if (loading) return <Text>Carregando...</Text>;

  if (!resultado || !resultado.items || resultado.items.length === 0) return <Text>Nenhuma pergunta encontrada.</Text>;

  return (
    <View style={styles.container}>
      {/* Card unificado para Documentações e S-Net */}
      <View style={styles.itemContainer}>
        {/* Título Documentações */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{resultado.items.find(item => item.id === 1)?.pergunta}</Text>
          <TouchableOpacity onPress={() => handleSectionSubmit(1)}>
            <Icon name="save" size={20} color={saveStatus[1] ? colors.success : colors.secondary} />
          </TouchableOpacity>
        </View>
        
        {/* Perguntas de Documentações */}
        {resultado.items.filter(item => item.idPai === 1).map((item) => (
          <View key={item.id}>
            <Text style={styles.subtitle}>{item.pergunta}</Text>
            <Select
              value={formData[item.id] || null}
              onChange={(value) => handleValueChange(item.id, String(value))}
              options={[
                { label: 'Selecione...', value: '' },
                { label: 'N/OK', value: 'N/OK' },
                { label: 'OK', value: 'OK' }
              ]}
              placeholder="Selecione uma opção"
            />
          </View>
        ))}

        {/* Separador visual entre as seções */}
        <View style={styles.sectionDivider} />

        {/* Título S-Net */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{resultado.items.find(item => item.id === 6)?.pergunta}</Text>
          <TouchableOpacity onPress={() => handleSectionSubmit(6)}>
            <Icon name="save" size={20} color={saveStatus[6] ? colors.success : colors.secondary} />
          </TouchableOpacity>
        </View>
        
        {/* Perguntas de S-Net */}
        {resultado.items.filter(item => item.idPai === 6).map((item) => (
          <View key={item.id}>
            <Text style={styles.subtitle}>{item.pergunta}</Text>
            <Select
              value={formData[item.id] || null}
              onChange={(value) => handleValueChange(item.id, String(value))}
              options={[
                { label: 'Selecione...', value: '' },
                { label: 'N/OK', value: 'N/OK' },
                { label: 'OK', value: 'OK' }
              ]}
              placeholder="Selecione uma opção"
            />
          </View>
        ))}
        
        <View style={styles.submitButtonContainer}>
          <TouchableOpacity
            style={styles.submitButton}
            onPress={() => handleSectionSubmit(6)}
            disabled={submittedItems.includes(6)}
          >
            <Text style={styles.submitButtonText}>
              {submittedItems.includes(6) ? 'Enviado' : 'Enviar Respostas'}
            </Text>
          </TouchableOpacity>
          {submittedItems.includes(6) && (
            <View style={styles.enviado}>
              <Text style={styles.enviadoText}>Respostas enviadas com sucesso!</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff', // Mudança: fundo branco único para eliminar camadas
    padding: 10,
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
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.secondary,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  submitButtonContainer: {
    marginTop: 10,
  },
  submitButton: {
    backgroundColor: '#d7711e',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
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
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 20,
    marginHorizontal: 5,
  },
});

export default Comissionamento;
