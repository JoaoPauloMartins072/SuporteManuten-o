import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import ModalAssinatura from './ModalAssinatura';

interface CapturaAssinaturaProps {
  onAssinaturaChange: (assinaturaBase64: string) => void;
  assinaturaAtual: string;
}

const CapturaAssinatura: React.FC<CapturaAssinaturaProps> = ({ 
  onAssinaturaChange, 
  assinaturaAtual
}) => {
  const [assinatura, setAssinatura] = useState(assinaturaAtual);
  const [modalVisible, setModalVisible] = useState(false);



  // Função para abrir o modal
  const handleOpenModal = () => {
    setModalVisible(true);
  };

  // Função para fechar o modal
  const handleCloseModal = () => {
    setModalVisible(false);
  };

  // Função para quando a assinatura é capturada no modal
  const handleAssinaturaCapturada = (assinaturaBase64: string) => {
    setAssinatura(assinaturaBase64);
    onAssinaturaChange(assinaturaBase64);
    setModalVisible(false);
  };

  // Função para limpar a assinatura
  const handleClear = () => {
    setAssinatura('');
    onAssinaturaChange('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Assinatura do Cliente</Text>
      
      {/* Área de Preview da Assinatura */}
      <View style={styles.previewContainer}>
        {assinatura ? (
          <View style={styles.signaturePreview}>
            <Image 
              source={{ uri: assinatura }} 
              style={styles.signatureImage}
              resizeMode="contain"
            />
            <View style={styles.previewOverlay}>
              <Text style={styles.previewText}>Assinatura Capturada</Text>
            </View>
          </View>
        ) : (
          <View style={styles.placeholderContainer}>
            <Icon name="edit" size={48} color="#ccc" />
            <Text style={styles.placeholderText}>
              Nenhuma assinatura capturada
            </Text>
          </View>
        )}
      </View>

      {/* Botões de Ação */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.captureButton]}
          onPress={handleOpenModal}
        >
          <Icon name="edit" size={20} color="#fff" />
          <Text style={styles.captureButtonText}>
            {assinatura ? 'Editar Assinatura' : 'Capturar Assinatura'}
          </Text>
        </TouchableOpacity>

        {assinatura && (
          <TouchableOpacity
            style={[styles.button, styles.clearButton]}
            onPress={handleClear}
          >
            <Icon name="clear" size={20} color="#666" />
            <Text style={styles.clearButtonText}>Limpar</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Status */}
      {assinatura && (
        <View style={styles.statusContainer}>
          <Icon name="check-circle" size={20} color="#4CAF50" />
          <Text style={styles.statusText}>
            Assinatura capturada com sucesso!
          </Text>
        </View>
      )}

      {/* Instruções */}
      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>
          • Clique em "Capturar Assinatura" para abrir o modal
        </Text>
        <Text style={styles.infoText}>
          • No modal, solicite ao cliente que assine
        </Text>
        <Text style={styles.infoText}>
          • Use "Editar Assinatura" para modificar se necessário
        </Text>
      </View>

      {/* Modal de Assinatura */}
      <ModalAssinatura
        visible={modalVisible}
        onClose={handleCloseModal}
        onAssinaturaCapturada={handleAssinaturaCapturada}
        assinaturaAtual={assinatura}
      />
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
  previewContainer: {
    height: 200,
    marginBottom: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    overflow: 'hidden',
    backgroundColor: '#f9f9f9',
  },
  signaturePreview: {
    flex: 1,
    position: 'relative',
  },
  signatureImage: {
    flex: 1,
    width: '100%',
  },
  previewOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  previewText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#999',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 6,
    marginHorizontal: 4,
  },
  captureButton: {
    backgroundColor: '#007AFF',
  },
  clearButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  captureButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  clearButtonText: {
    color: '#666',
    fontWeight: '600',
    marginLeft: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8f5e8',
    padding: 12,
    borderRadius: 6,
    marginBottom: 16,
  },
  statusText: {
    color: '#2d5a2d',
    fontWeight: '600',
    marginLeft: 8,
  },
  infoContainer: {
    marginTop: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
});

export default CapturaAssinatura;
