import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';

interface FechamentoOSProps {
  onFinalizar: () => void;
  podeFinalizar: boolean;
  ordemServicoId: number;
}

const FechamentoOS: React.FC<FechamentoOSProps> = ({ 
  onFinalizar, 
  podeFinalizar, 
  ordemServicoId 
}) => {
  
  const handleFinalizar = () => {
    if (!podeFinalizar) {
      Alert.alert(
        'Campos Obrigatórios',
        'Por favor, preencha todos os dados do cliente e capture a assinatura antes de finalizar a OS.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Finalizar Ordem de Serviço',
      `Tem certeza que deseja finalizar a OS #${ordemServicoId}?\n\nEsta ação não pode ser desfeita.`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Finalizar',
          style: 'destructive',
          onPress: onFinalizar,
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Finalização da OS</Text>
      
      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>
          Ordem de Serviço #{ordemServicoId}
        </Text>
        <Text style={styles.infoText}>
          Para finalizar esta OS, certifique-se de que:
        </Text>
        <Text style={styles.requirementText}>
          • Dados do cliente estão preenchidos
        </Text>
        <Text style={styles.requirementText}>
          • Assinatura foi capturada
        </Text>
        <Text style={styles.requirementText}>
          • Todos os formulários foram enviados
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.finalizarButton,
          podeFinalizar ? styles.finalizarButtonEnabled : styles.finalizarButtonDisabled
        ]}
        onPress={handleFinalizar}
        disabled={!podeFinalizar}
      >
        <Text style={[
          styles.finalizarButtonText,
          podeFinalizar ? styles.finalizarButtonTextEnabled : styles.finalizarButtonTextDisabled
        ]}>
          {podeFinalizar ? 'Finalizar OS' : 'Preencha os campos obrigatórios'}
        </Text>
      </TouchableOpacity>

      {!podeFinalizar && (
        <View style={styles.warningContainer}>
          <Text style={styles.warningText}>
            ⚠️ Complete todos os campos obrigatórios para finalizar a OS
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  infoContainer: {
    marginBottom: 20,
  },
  infoText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    marginBottom: 4,
  },
  finalizarButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  finalizarButtonEnabled: {
    backgroundColor: '#28a745',
  },
  finalizarButtonDisabled: {
    backgroundColor: '#e9ecef',
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  finalizarButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  finalizarButtonTextEnabled: {
    color: '#fff',
  },
  finalizarButtonTextDisabled: {
    color: '#6c757d',
  },
  warningContainer: {
    backgroundColor: '#fff3cd',
    padding: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ffeaa7',
  },
  warningText: {
    color: '#856404',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default FechamentoOS;
