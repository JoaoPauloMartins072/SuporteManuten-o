import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { logForm, logError, logSuccess } from '../../utils/logging/logger';
import DadosCliente from './DadosCliente';
import CapturaAssinatura from './CapturaAssinatura';
import FechamentoOS from './FechamentoOS';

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
  // Estados para dados do cliente
  const [clienteData, setClienteData] = useState({
    nome: '',
    email: ''
  });

  // Estado para assinatura capturada
  const [assinatura, setAssinatura] = useState<string>('');

  // Estado para controlar se pode finalizar
  const [podeFinalizar, setPodeFinalizar] = useState(false);

  // Função para atualizar dados do cliente
  const handleClienteDataChange = (data: { nome: string; email: string }) => {
    setClienteData(data);
    verificarSePodeFinalizar(data, assinatura);
  };

  // Função para atualizar assinatura
  const handleAssinaturaChange = (assinaturaBase64: string) => {
    setAssinatura(assinaturaBase64);
    verificarSePodeFinalizar(clienteData, assinaturaBase64);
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

      const assinaturaData: AssinaturaData = {
        ordemServicoId: orderServiceId,
        clienteNome: clienteData.nome,
        clienteEmail: clienteData.email,
        assinaturaBase64: assinatura,
        dataAssinatura: new Date().toISOString(),
        status: 'FINALIZADO'
      };

      // TODO: Enviar para API quando estiver disponível
      console.log('📝 [ASSINATURA] Dados para envio:', {
        ordemServicoId: assinaturaData.ordemServicoId,
        clienteNome: assinaturaData.clienteNome,
        clienteEmail: assinaturaData.clienteEmail,
        dataAssinatura: assinaturaData.dataAssinatura,
        status: assinaturaData.status,
        assinaturaLength: assinaturaData.assinaturaBase64.length
      });

      // Simular envio bem-sucedido
      logSuccess('Assinatura', 'OS finalizada com sucesso', { orderServiceId });
      
      Alert.alert(
        'Sucesso!',
        'Ordem de Serviço finalizada com sucesso!',
        [{ text: 'OK' }]
      );

      // Chamar callback se fornecido
      if (onOSFinalizada) {
        onOSFinalizada(assinaturaData);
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
});

export default Assinatura;
