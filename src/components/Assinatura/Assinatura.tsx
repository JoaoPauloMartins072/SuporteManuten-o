import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { logForm, logError, logSuccess } from '../../utils/logging/logger';
import DadosCliente from './DadosCliente';
import CapturaAssinatura from './CapturaAssinatura';
import FechamentoOS from './FechamentoOS';
import { useImageBase64 } from '../../hooks/useImageBase64';
import { AssinaturaBase64Data } from '../../services/imageBase64Service';

interface AssinaturaProps {
  orderServiceId: number;
  onOSFinalizada?: (assinaturaData: AssinaturaData) => void;
}

export interface AssinaturaData {
  ordemServicoId: number;
  clienteNome: string;
  clienteEmail: string;
  assinaturaBase64: string;
  dataAssinatura: string;
  status: 'PENDENTE' | 'ASSINADO' | 'FINALIZADO';
}

const Assinatura: React.FC<AssinaturaProps> = ({ orderServiceId, onOSFinalizada }) => {
  // Hook para conversão de imagens base64
  const {
    convertToBase64,
    convertToUri,
    createFormImageData,
    converting,
    error: imageError
  } = useImageBase64();

  // Estados para dados do cliente
  const [clienteData, setClienteData] = useState({
    nome: '',
    email: ''
  });

  // Estado para assinatura capturada
  const [assinatura, setAssinatura] = useState<string>('');

  // Estado para dados estruturados da assinatura
  const [assinaturaData, setAssinaturaData] = useState<AssinaturaBase64Data | null>(null);

  // Estado para controlar se pode finalizar
  const [podeFinalizar, setPodeFinalizar] = useState(false);

  // Função para atualizar dados do cliente
  const handleClienteDataChange = (data: { nome: string; email: string }) => {
    setClienteData(data);
    verificarSePodeFinalizar(data, assinatura);
  };

  // Função para atualizar assinatura
  const handleAssinaturaChange = async (assinaturaBase64: string) => {
    try {
      setAssinatura(assinaturaBase64);
      
      if (assinaturaBase64) {
        logForm('processando_assinatura', 'assinatura', { orderServiceId });
        
        // Criar dados estruturados da assinatura
        const assinaturaStructured = {
          base64: assinaturaBase64,
          mimeType: 'image/png', // Assinaturas são sempre PNG
          size: assinaturaBase64.length * 0.75, // Aproximação do tamanho em bytes
          capturedAt: new Date().toISOString(),
          clienteNome: clienteData.nome,
          clienteEmail: clienteData.email
        };
        
        setAssinaturaData(assinaturaStructured);
        
        console.log('✍️ [Assinatura] Assinatura processada:', {
          orderServiceId,
          clienteNome: clienteData.nome,
          clienteEmail: clienteData.email,
          base64Length: assinaturaBase64.length,
          size: assinaturaStructured.size,
          mimeType: assinaturaStructured.mimeType
        });
        
        logSuccess('Assinatura', 'Assinatura processada com sucesso', {
          orderServiceId,
          clienteNome: clienteData.nome,
          size: assinaturaStructured.size
        });
      } else {
        setAssinaturaData(null);
      }
      
      verificarSePodeFinalizar(clienteData, assinaturaBase64);
      
    } catch (error) {
      logError('Assinatura', 'Erro ao processar assinatura', { orderServiceId, error });
      Alert.alert('Erro', 'Falha ao processar assinatura. Tente novamente.');
    }
  };

  // Função para verificar se pode finalizar OS
  const verificarSePodeFinalizar = (cliente: { nome: string; email: string }, assinatura: string) => {
    const temDadosCliente = cliente.nome.trim().length > 0 && cliente.email.trim().length > 0;
    const temAssinatura = assinatura.length > 0;
    
    setPodeFinalizar(temDadosCliente && temAssinatura);
  };

  // Função para finalizar OS
  const handleFinalizarOS = async () => {
    try {
      logForm('finalizando', 'assinatura', { orderServiceId });

      if (!assinaturaData) {
        Alert.alert('Erro', 'Dados da assinatura não encontrados. Tente capturar a assinatura novamente.');
        return;
      }

      const assinaturaDataFinal: AssinaturaData = {
        ordemServicoId: orderServiceId,
        clienteNome: clienteData.nome,
        clienteEmail: clienteData.email,
        assinaturaBase64: assinatura,
        dataAssinatura: new Date().toISOString(),
        status: 'FINALIZADO'
      };

      console.log('✍️ [Assinatura] Finalizando OS com dados:', {
        orderServiceId,
        clienteNome: clienteData.nome,
        clienteEmail: clienteData.email,
        assinaturaSize: assinaturaData.size,
        assinaturaMimeType: assinaturaData.mimeType,
        assinaturaBase64Length: assinaturaData.base64.length
      });

      // TODO: Enviar para API quando estiver disponível
      // Aqui seria onde enviaríamos os dados para a API
      // Por enquanto, vamos simular o envio

      // Simular envio bem-sucedido
      logSuccess('Assinatura', 'OS finalizada com sucesso', { 
        orderServiceId,
        clienteNome: clienteData.nome,
        assinaturaSize: assinaturaData.size
      });
      
      Alert.alert(
        'Sucesso!',
        'Ordem de Serviço finalizada com sucesso!',
        [{ text: 'OK' }]
      );

      // Chamar callback se fornecido
      if (onOSFinalizada) {
        onOSFinalizada(assinaturaDataFinal);
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      logError('Assinatura', 'Erro ao finalizar OS', { orderServiceId, error: errorMessage });
      
      Alert.alert(
        'Erro',
        'Falha ao finalizar Ordem de Serviço. Tente novamente.',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Indicador de conversão de imagens */}
      {converting && (
        <View style={styles.convertingIndicator}>
          <Text style={styles.convertingText}>Processando assinatura...</Text>
        </View>
      )}

      {/* Indicador de erro de imagem */}
      {imageError && (
        <View style={styles.errorIndicator}>
          <Text style={styles.errorText}>Erro: {imageError}</Text>
        </View>
      )}

      <View style={styles.section}>
        <DadosCliente
          onDataChange={handleClienteDataChange}
          initialData={clienteData}
        />
      </View>

      <View style={styles.section}>
        <CapturaAssinatura
          onAssinaturaChange={handleAssinaturaChange}
          assinaturaAtual={assinatura}
        />
      </View>

      <View style={styles.section}>
        <FechamentoOS
          onFinalizar={handleFinalizarOS}
          podeFinalizar={podeFinalizar}
          ordemServicoId={orderServiceId}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contentContainer: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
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

export default Assinatura;
