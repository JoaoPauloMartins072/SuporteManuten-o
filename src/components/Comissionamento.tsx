import React, { useEffect, useState } from 'react';
import { View, Button, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { colors } from '../../assets/theme';
import { ComissionamentoProps } from '../types/interfaces/ComissionamentoPropsInterfaces';
import { fetchComissionamentoResponses, enviarRespostasComissionamento } from '../services/responseService';
import { fetchQuizImages } from '../services/quizService';
import { QuizImageItem } from '../types/interfaces/ProcedimentoInterfaces';
import { useOfflineMode } from '../hooks/useOfflineMode';
import OfflineResponseService from '../services/offlineResponseService';

const Comissionamento: React.FC<ComissionamentoProps> = ({ orderServiceId }) => {
  const [quizItems, setQuizItems] = useState<QuizImageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<{ [key: number]: string }>({});
  const [saveStatus, setSaveStatus] = useState<Record<number, boolean>>({});
  const [submittedItems, setSubmittedItems] = useState<number[]>([]); // Estado para controlar os itens enviados
  
  // Hook para modo offline
  const { saveOffline, isOnline, hasPendingItems } = useOfflineMode();
  
  const colors = {
    primary: '#000',
    secondary: '#fff',
    success: '#0f0', // Adiciona sucesso
  };
  
  useEffect(() => {
    const loadQuizData = async () => {
      setLoading(true);
      try {
        // Carrega os dados das perguntas
        const quizData = await fetchQuizImages();
        setQuizItems(quizData.items || []);

        // Carrega as respostas do backend
        const savedResponses = await fetchComissionamentoResponses(orderServiceId);

        // ✅ SALVAR NO CACHE OFFLINE automaticamente
        console.log('💾 [Comissionamento] Salvando respostas no cache offline...', {
            responsesCount: savedResponses ? Object.keys(savedResponses).length : 0,
            sampleResponse: savedResponses ? Object.entries(savedResponses)[0] : null
        });
        await OfflineResponseService.saveResponses(orderServiceId, savedResponses);
        console.log('✅ [Comissionamento] Respostas salvas no cache offline com sucesso!');

        // Atualiza o formData com as respostas recebidas, garantindo que seja no formato correto
        setFormData(savedResponses);

      } catch (error) {
        console.log('❌ [Comissionamento] Erro online, tentando carregar do cache offline...', {
          error: error instanceof Error ? error.message : 'Unknown error',
          orderServiceId,
          timestamp: new Date().toISOString()
        });

        // ✅ SE FALHAR ONLINE, CARREGA DO CACHE OFFLINE
        console.log('📱 [Comissionamento] Verificando cache offline...');
        const cachedResponses = await OfflineResponseService.getResponses(orderServiceId);
        
        if (cachedResponses) {
          console.log('📱 [Comissionamento] Respostas encontradas no cache offline:', {
            orderServiceId,
            responsesCount: cachedResponses.length,
            timestamp: new Date().toISOString()
          });
          
          // ✅ CORREÇÃO: Converter formato do cache para o formato esperado
          const formattedResponses = cachedResponses.reduce<{ [key: number]: string }>(
            (acc, response) => {
              // ✅ CORREÇÃO: Usar quizId correto e mapear resposta
              acc[response.quizId] = response.resposta || 'N/OK';
              console.log(`📱 [Comissionamento] Mapeando resposta ${response.quizId}:`, response.resposta);
              return acc;
            },
            {}
          );
          
          console.log('📱 [Comissionamento] Respostas formatadas do cache:', formattedResponses);
          setFormData(formattedResponses);
        } else {
          console.log('❌ [Comissionamento] Nenhuma resposta encontrada no cache offline');
        }
      } finally {
        setLoading(false);
      }
    };

    loadQuizData();
  }, [orderServiceId]);



  const handleValueChange = (itemId: number, value: string) => {

    setFormData((prevData) => ({
      ...prevData,
      [itemId]: value, // Salva diretamente o valor como string
    }));
  };

  

  const handleSectionSubmit = async (parentId: number) => {
    try {
      // Dados formatados diretamente do formData
      const dadosFormatados = {
        ordemServicoId: orderServiceId,
        ordemAssinada: formData[2] === "OK", // Mapear IDs para os campos
        checkListPreenchido: formData[4] === "OK",
        documentoFoto: formData[5] === "OK",
        instalacaoReportPadrao: formData[3] === "OK",
        testeFuncionamento: formData[8] === "OK",
        testeRun: formData[7] === "OK",
      };

      // Se estiver offline, salvar localmente
      if (!isOnline) {
        console.log('📱 [Comissionamento] Modo offline detectado, salvando no cache...', {
          orderServiceId,
          parentId,
          timestamp: new Date().toISOString()
        });

        // ✅ SALVAR CADA RESPOSTA NO CACHE OFFLINE
        for (const [quizId, resposta] of Object.entries(formData)) {
          if (resposta && resposta !== '') {
            await OfflineResponseService.saveResponse({
              orderServiceId: orderServiceId,
              quizId: parseInt(quizId),
              resposta: resposta,
              reprovacao: false,
              observacao: `Comissionamento: ${resposta}`,
              imagens: []
            });
          }
        }

        // ✅ SALVAR NO SISTEMA OFFLINE também (para sincronização futura)
        const success = await saveOffline(
          orderServiceId,
          parentId,
          'N/OK',
          false,
          `Comissionamento: ${Object.keys(formData).length} campos`,
          []
        );

        if (success) {
          setSubmittedItems((prev) => [...prev, parentId]);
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
      await enviarRespostasComissionamento(orderServiceId, dadosFormatados);
      setSubmittedItems((prev) => [...prev, parentId]); // Marca a seção como enviada
    } catch (error) {
      console.error('Erro ao enviar respostas do Comissionamento:', error);
      
      // Se falhou online, tentar salvar offline
      if (isOnline) {
        console.log('⚠️ [Comissionamento] Falha online, salvando no cache offline...', {
          orderServiceId,
          parentId,
          timestamp: new Date().toISOString()
        });

        Alert.alert(
          'Falha na Conexão',
          'Tentando salvar dados offline...',
          [{ text: 'OK' }]
        );

        // ✅ SALVAR NO CACHE OFFLINE
        for (const [quizId, resposta] of Object.entries(formData)) {
          if (resposta && resposta !== '') {
            await OfflineResponseService.saveResponse({
              orderServiceId: orderServiceId,
              quizId: parseInt(quizId),
              resposta: resposta,
              reprovacao: false,
              observacao: `Comissionamento: ${resposta}`,
              imagens: []
            });
          }
        }

        const success = await saveOffline(
          orderServiceId,
          parentId,
          'N/OK',
          false,
          `Comissionamento: ${Object.keys(formData).length} campos`,
          []
        );

        if (success) {
          setSubmittedItems((prev) => [...prev, parentId]);
          Alert.alert(
            'Salvo Offline',
            'Dados salvos localmente no cache devido à falha na conexão.',
            [{ text: 'OK' }]
          );
        }
      }
    }
  };



  if (loading) return <Text>Carregando...</Text>;

  if (!quizItems || quizItems.length === 0) return <Text>Nenhuma pergunta encontrada.</Text>;

  return (
    <View style={styles.container}>
      {/* Picker para Documentações */}
      <View style={styles.itemContainer}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{quizItems.find(item => item.id === 1)?.pergunta}</Text>
          <TouchableOpacity onPress={() => handleSectionSubmit(1)}>
          <Icon name="save" size={20} color={saveStatus[1] ? colors.success : colors.secondary} />
          </TouchableOpacity>
        </View>
        {quizItems.filter(item => item.idPai === 1).map((item) => (
          <View key={item.id}>
            <Text style={styles.subtitle}>{item.pergunta}</Text>
            <Picker
              selectedValue={formData[item.id] || ''} // Usa '' se não houver valor, mostrando "Selecione..."
              onValueChange={(itemValue) => handleValueChange(item.id, itemValue)} // Atualiza o valor diretamente
              style={{ height: 50, width: '100%', borderWidth: 1, borderColor: '#ccc',
                color: 'black'}}
            >
              <Picker.Item label="Selecione..." value="" />
              <Picker.Item label="N/OK" value="N/OK" />
              <Picker.Item label="OK" value="OK" />
            </Picker>


          </View>
        ))}
      </View>

      {/* Picker para S-Net */}
      <View style={styles.itemContainer}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{quizItems.find(item => item.id === 6)?.pergunta}</Text>
          <TouchableOpacity onPress={() => handleSectionSubmit(6)}>
            <Icon name="save" size={20} color={saveStatus[6] ? colors.success : colors.secondary} />
          </TouchableOpacity>
        </View>
        {quizItems.filter(item => item.idPai === 6).map((item) => (
          <View key={item.id}>
            <Text style={styles.subtitle}>{item.pergunta}</Text>
            <Picker
              selectedValue={formData[item.id] || ''} // Usa '' se não houver valor, mostrando "Selecione..."
              onValueChange={(itemValue) => handleValueChange(item.id, itemValue)} // Atualiza o valor diretamente
              style={{ height: 50, width: '100%', borderWidth: 1, borderColor: '#ccc',
                color: 'black' }}
            >
              <Picker.Item label="Selecione..." value="" />
              <Picker.Item label="N/OK" value="N/OK" />
              <Picker.Item label="OK" value="OK" />
            </Picker>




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
    backgroundColor: '#f5f5f5',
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
});

export default Comissionamento;
