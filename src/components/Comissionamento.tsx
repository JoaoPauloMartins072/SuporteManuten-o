// React e React Native
import React, { useEffect, useState, memo } from 'react';
import { View, Button, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Componentes
import Select from './Select';

// Assets e tema
import { colors } from '../../assets/theme';

// Tipos e interfaces
import { ComissionamentoProps } from '../types/interfaces/ComissionamentoPropsInterfaces';
import { QuizImageItem } from '../types/interfaces/ProcedimentoInterfaces';

// Serviços
import { fetchComissionamentoResponses, enviarRespostasComissionamento } from '../services/responseService';
import { fetchQuizImages } from '../services/quizService';
// import OfflineResponseService from '../services/offlineResponseService';

// Hooks
// import { useOfflineMode } from '../hooks/useOfflineMode';
import { useOfflineData } from '../hooks/useOfflineData';
import { useCacheSync } from '../context/CacheSyncContext';

// Utilitários
import { logForm, logError, logSuccess } from '../utils/logging/logger';

// Interface para dados do cache
interface ComissionamentoData {
  items: QuizImageItem[];
  formData: { [key: number]: string };
}

const Comissionamento: React.FC<ComissionamentoProps> = ({ orderServiceId }) => {
  const [resultado, setResultado] = useState<ComissionamentoData>({ items: [], formData: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Hook para verificar dados offline
  const { isAvailable: hasOfflineData, data: offlineData, isLoading: offlineLoading } = useOfflineData(orderServiceId);

  // Função para carregar dados diretamente da API
  const loadData = async () => {
    try {
      setLoading(true);
      logForm('carregando', 'comissionamento', { orderServiceId });

      // Verificar se há dados offline disponíveis
      if (hasOfflineData && offlineData) {
        logForm('usando_dados_offline', 'comissionamento', { orderServiceId });
        
        // Usar dados offline
        const quizData = offlineData.comissionamentoQuestions;
        const items = quizData.items || [];

        // Carrega as respostas do backend dos dados offline
        const savedResponses = offlineData.comissionamentoResponses || {};

        console.log('📱 [Comissionamento] Usando dados offline:', {
          perguntas: items.length,
          respostas: Object.keys(savedResponses).length
        });

        // Formatar respostas
        const formData = savedResponses;

        setResultado({
          items,
          formData
        });

        setError(null);
        setLoading(false);
        return;
      }
      
      // Carrega os dados das perguntas
      const quizData = await fetchQuizImages();
      const items = quizData.items || [];

      // Carrega as respostas do backend (pode retornar objeto vazio se não houver respostas)
      let savedResponses = {};
      try {
        savedResponses = await fetchComissionamentoResponses(orderServiceId);
      } catch (error) {
        console.log('⚠️ [Comissionamento] Nenhuma resposta encontrada, continuando sem respostas salvas:', {
          orderServiceId,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        savedResponses = {};
      }

      // Formatar respostas
      const formData = savedResponses || {};

      logForm('carregado', 'comissionamento', { 
        orderServiceId, 
        questionsCount: items.length,
        responsesCount: Object.keys(formData).length
      });

      setResultado({
        items,
        formData
      });

      setError(null);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('Comissionamento', 'Erro ao carregar dados', { orderServiceId, error: errorMessage });

      // Se falhar online, carrega do cache offline
      // const cachedResponses = await OfflineResponseService.getResponses(orderServiceId);
      
      // if (cachedResponses) {
      //   // Converter formato do cache
      //   const formData = cachedResponses.reduce<{ [key: number]: string }>(
      //     (acc: any, response: any) => {
      //       acc[response.quizId] = response.resposta || 'N/OK';
      //       return acc;
      //     },
      //     {}
      //   );

      //   // Buscar dados do quiz do cache offline
      //   const quizData = await fetchQuizImages();
      //   const items = quizData.items || [];

      //   setResultado({
      //     items,
      //     formData
      //   });
      // } else {
      //   setResultado({
      //     items: [],
      //     formData: {}
      //   });
      // }
    } finally {
      setLoading(false);
    }
  };

  // Estados locais para formulário
  const [formData, setFormData] = useState<{ [key: number]: string }>({});
  const [submittedItems, setSubmittedItems] = useState<number[]>([]);
  const [sendingItems, setSendingItems] = useState<number[]>([]);
  
  // Hook para modo offline
  // const { saveOffline, isOnline } = useOfflineMode();
  
  // Hook para sincronização de cache
  const { addSyncListener, removeSyncListener } = useCacheSync();
  
  // Sincronizar dados do cache quando carregados
  useEffect(() => {
    if (resultado) {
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
        await loadData();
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
  }, [orderServiceId]);

  // Carregar dados na inicialização - aguardar dados offline se disponíveis
  useEffect(() => {
    if (!offlineLoading) {
      loadData();
    }
  }, [orderServiceId, offlineLoading, hasOfflineData, offlineData]);

  const handleValueChange = (itemId: number, value: string) => {
    const newFormData = {
      ...formData,
      [itemId]: value,
    };
    setFormData(newFormData);
  };

  // Função para criar respostas da seção
  const createSectionResponses = (sectionId: number) => {
    const sectionItems = resultado?.items.filter(item => item.idPai === sectionId) || [];
    const sectionResponses: { [key: number]: string } = {};
    
    // Coletar respostas da seção (filtrar opção "Selecione...")
    sectionItems.forEach(item => {
      const value = formData[item.id];
      if (value && value.trim() !== '' && value !== 'Selecione...') {
        sectionResponses[item.id] = value;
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
      // await OfflineResponseService.saveResponses(orderServiceId, responsesArray);
      
      // Salvar no sistema offline para sincronização futura
      // for (const [quizId, resposta] of Object.entries(sectionResponses)) {
      //   await saveOffline(
      //     orderServiceId,
      //     parseInt(quizId),
      //     resposta,
      //     false,
      //     '',
      //     []
      //   );
      // }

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
    // Verificar se já foi enviado
    if (submittedItems.includes(sectionId)) {
      return;
    }

    try {
      const { sectionResponses } = createSectionResponses(sectionId);
      
      if (Object.keys(sectionResponses).length === 0) {
        Alert.alert('Aviso', 'Nenhuma resposta para enviar nesta seção.');
        return;
      }

      // Marcar como enviando
      setSendingItems(prev => [...prev, sectionId]);

      logForm('enviando', 'comissionamento_secao', { 
        orderServiceId, 
        sectionId, 
        responsesCount: Object.keys(sectionResponses).length 
      });

      // Se estiver offline, salvar localmente
      // if (!isOnline) {
      //   await saveSectionOffline(sectionId);
      //   setSendingItems(prev => prev.filter(id => id !== sectionId));
      //   setSubmittedItems(prev => [...prev, sectionId]);
      //   return;
      // }

      // Se estiver online, tentar enviar normalmente
      await enviarRespostasComissionamento(orderServiceId, sectionResponses);
      
      // Marcar como enviado
      setSendingItems(prev => prev.filter(id => id !== sectionId));
      setSubmittedItems(prev => [...prev, sectionId]);
      logSuccess('Comissionamento', 'Dados enviados online', { orderServiceId, sectionId });
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('Comissionamento', 'Erro ao enviar dados', { orderServiceId, sectionId, error: errorMessage });
      
      // Remover do estado de enviando
      setSendingItems(prev => prev.filter(id => id !== sectionId));
      
      // Se falhou online, tentar salvar offline
      // if (isOnline) {
        // logForm('falha_online', 'comissionamento_secao', {
        //   orderServiceId,
        //   sectionId
        // });

        // Alert.alert(
        //   'Falha na Conexão',
        //   'Tentando salvar dados offline...',
        //   [{ text: 'OK' }]
        // );

        // await saveSectionOffline(sectionId);
        // setSubmittedItems(prev => [...prev, sectionId]);
      // }
    }
  };

  // Função para verificar se uma seção tem respostas salvas no banco
  const hasSavedResponses = (sectionId: number): boolean => {
    if (!resultado) return false;
    
    const sectionItems = resultado.items.filter((item) => item.idPai === sectionId);
    if (sectionItems.length === 0) return false;
    
    // Verificar se todos os itens têm respostas salvas no banco (formData inicial)
    return sectionItems.every(item => {
      const savedValue = resultado.formData[item.id];
      return savedValue && savedValue.trim() !== '' && savedValue !== 'Selecione...';
    });
  };

  // Função para verificar se uma seção pode ser enviada
  const canSubmitSection = (sectionId: number): boolean => {
    // Se já foi enviado, não pode enviar novamente
    if (submittedItems.includes(sectionId)) {
      return false;
    }
    
    // Se já tem respostas salvas no banco, não pode enviar novamente
    if (hasSavedResponses(sectionId)) {
      return false;
    }
    
    // Se está enviando, não pode enviar
    if (sendingItems.includes(sectionId)) {
      return false;
    }
    
    // Verificar se todos os campos estão preenchidos no frontend
    if (!resultado) return false;
    
    const sectionItems = resultado.items.filter((item) => item.idPai === sectionId);
    if (sectionItems.length === 0) return false;
    
    // Verificar se todos os itens têm select preenchido no frontend (excluir "Selecione...")
    return sectionItems.every(item => {
      const formValue = formData[item.id];
      return formValue && formValue.trim() !== '' && formValue !== 'Selecione...';
    });
  };

  // Função para verificar se todas as respostas de uma seção estão preenchidas (para exibição)
  const isSectionComplete = (sectionId: number): boolean => {
    // Se já foi enviado, está completa
    if (submittedItems.includes(sectionId)) {
      return true;
    }
    
    // Se tem respostas salvas no banco, está completa
    if (hasSavedResponses(sectionId)) {
      return true;
    }
    
    return false;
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
            {/* Mensagem de validação */}
            {(!formData[item.id] || formData[item.id] === 'Selecione...') && !hasSavedResponses(1) && !submittedItems.includes(1) && (
              <Text style={styles.validationMessage}>⚠️ Campo obrigatório</Text>
            )}
          </View>
        ))}

        {/* Separador visual entre as seções */}
        <View style={styles.sectionDivider} />

        {/* Título S-Net */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{resultado.items.find(item => item.id === 6)?.pergunta}</Text>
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
            {/* Mensagem de validação */}
            {(!formData[item.id] || formData[item.id] === 'Selecione...') && !hasSavedResponses(6) && !submittedItems.includes(6) && (
              <Text style={styles.validationMessage}>⚠️ Campo obrigatório</Text>
            )}
          </View>
        ))}
        
        <View style={styles.submitButtonContainer}>
          <TouchableOpacity
            style={[
              styles.submitButton,
              !canSubmitSection(6) && styles.submitButtonDisabled
            ]}
            onPress={() => handleSectionSubmit(6)}
            disabled={!canSubmitSection(6)}
          >
            <Text style={[
              styles.submitButtonText,
              !canSubmitSection(6) && styles.submitButtonTextDisabled
            ]}>
              {sendingItems.includes(6) 
                ? 'Enviando...' 
                : hasSavedResponses(6)
                  ? 'Enviado'
                  : submittedItems.includes(6) 
                    ? 'Enviado' 
                    : 'Enviar Respostas'
              }
            </Text>
          </TouchableOpacity>
          {(submittedItems.includes(6) || hasSavedResponses(6)) && (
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
    backgroundColor: '#fff',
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
  submitButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.6,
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
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 20,
    marginHorizontal: 5,
  },
  validationMessage: {
    color: '#d32f2f',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
});

export default memo(Comissionamento);