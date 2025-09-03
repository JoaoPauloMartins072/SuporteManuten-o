import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  Alert,
  Dimensions 
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import SignatureScreen from 'react-native-signature-canvas';

interface ModalAssinaturaProps {
  visible: boolean;
  onClose: () => void;
  onAssinaturaCapturada: (assinaturaBase64: string) => void;
  assinaturaAtual?: string;
}

const ModalAssinatura: React.FC<ModalAssinaturaProps> = ({
  visible,
  onClose,
  onAssinaturaCapturada,
  assinaturaAtual = ''
}) => {
  const [assinatura, setAssinatura] = useState(assinaturaAtual);
  const signatureRef = useRef<any>(null);
  const { width, height } = Dimensions.get('window');

  // Função chamada quando a assinatura é capturada
  const handleOK = (signature: string) => {
    console.log('📝 [MODAL ASSINATURA] Assinatura capturada, tamanho:', signature.length);
    setAssinatura(signature);
  };

  // Função chamada quando há erro na captura
  const handleEmpty = () => {
    console.log('📝 [MODAL ASSINATURA] Assinatura vazia');
    setAssinatura('');
  };

  // Função para limpar a assinatura
  const handleClear = () => {
    if (signatureRef.current) {
      signatureRef.current.clearSignature();
    }
    setAssinatura('');
  };

  // Função para confirmar a assinatura
  const handleConfirm = () => {
    if (signatureRef.current) {
      signatureRef.current.readSignature();
    }
  };

  // Função para salvar a assinatura
  const handleSave = () => {
    if (assinatura && assinatura.length > 0) {
      onAssinaturaCapturada(assinatura);
      onClose();
    } else {
      Alert.alert(
        'Assinatura Vazia',
        'Por favor, capture uma assinatura antes de salvar.',
        [{ text: 'OK' }]
      );
    }
  };

  // Função para cancelar
  const handleCancel = () => {
    if (assinatura && assinatura.length > 0) {
      Alert.alert(
        'Cancelar Assinatura',
        'Você tem uma assinatura não salva. Deseja realmente cancelar?',
        [
          { text: 'Continuar Editando', style: 'cancel' },
          { 
            text: 'Cancelar', 
            style: 'destructive',
            onPress: () => {
              setAssinatura(assinaturaAtual);
              onClose();
            }
          }
        ]
      );
    } else {
      onClose();
    }
  };

  // Estilo personalizado para o canvas de assinatura
  const style = `
    .m-signature-pad {
      background-color: #fff;
      border: 1px solid #ddd;
      border-radius: 8px;
      touch-action: none;
      -webkit-touch-callout: none;
      -webkit-user-select: none;
      -khtml-user-select: none;
      -moz-user-select: none;
      -ms-user-select: none;
      user-select: none;
    }
    .m-signature-pad--body {
      border: none;
      touch-action: none;
    }
    .m-signature-pad--body canvas {
      border-radius: 8px;
      touch-action: none;
      -webkit-touch-callout: none;
      -webkit-user-select: none;
      -khtml-user-select: none;
      -moz-user-select: none;
      -ms-user-select: none;
      user-select: none;
    }
  `;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleCancel}
    >
      <View style={styles.container}>
        {/* Header do Modal */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleCancel}
          >
            <Icon name="close" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Assinatura do Cliente</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Área de Assinatura */}
        <View style={styles.signatureArea}>
          <View style={styles.instructionsContainer}>
            <Text style={styles.instructionsText}>
              Solicite ao cliente que assine na área abaixo
            </Text>
          </View>

          <View style={styles.signatureContainer}>
            <SignatureScreen
              ref={signatureRef}
              onOK={handleOK}
              onEmpty={handleEmpty}
              descriptionText=""
              clearText="Limpar"
              confirmText="Confirmar"
              webStyle={style}
              autoClear={false}
              imageType="image/png"
              backgroundColor="#fff"
              penColor="#000"
              minWidth={2}
              maxWidth={3}
            />
          </View>

          

          {/* Status da Assinatura */}
          {assinatura && (
            <View style={styles.statusContainer}>
              <Icon name="check-circle" size={20} color="#4CAF50" />
              <Text style={styles.statusText}>
                Assinatura capturada com sucesso!
              </Text>
            </View>
          )}
        </View>

        {/* Footer com Botões de Ação */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.footerButton, styles.cancelButton]}
            onPress={handleCancel}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.footerButton, 
              styles.saveButton,
              !assinatura && styles.saveButtonDisabled
            ]}
            onPress={handleSave}
            disabled={!assinatura}
          >
            <Text style={[
              styles.saveButtonText,
              !assinatura && styles.saveButtonTextDisabled
            ]}>
              Salvar Assinatura
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ff820d',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: 50, // Para status bar
  },
  closeButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  placeholder: {
    width: 40, // Para centralizar o título
  },
  signatureArea: {
    flex: 1,
    padding: 16,
  },
  instructionsContainer: {
    backgroundColor: '#e3f2fd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  instructionsText: {
    fontSize: 14,
    color: '#1976d2',
    textAlign: 'center',
    fontWeight: '500',
  },
  signatureContainer: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 16,
    overflow: 'hidden',
  },
  
     statusContainer: {
     flexDirection: 'row',
     alignItems: 'center',
     justifyContent: 'center',
     backgroundColor: '#e8f5e8',
     padding: 12,
     borderRadius: 8,
     marginTop: 16,
     marginBottom: 16,
   },
  statusText: {
    color: '#2d5a2d',
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  footerButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 8,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  saveButton: {
    backgroundColor: '#28a745',
  },
  saveButtonDisabled: {
    backgroundColor: '#e9ecef',
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 16,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  saveButtonTextDisabled: {
    color: '#6c757d',
  },
});

export default ModalAssinatura;
