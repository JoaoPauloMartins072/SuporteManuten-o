import React, { createContext, useState, useContext } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// Interface para o contexto de erro
interface ErrorContextType {
  showError: (message: string) => void; // Exibe um erro
  hideError: () => void; // Oculta o erro
}

// Criando o ErrorContext
const ErrorContext = createContext<ErrorContextType | undefined>(undefined);

// Provedor do ErrorContext
export const ErrorProvider: React.FC<React.PropsWithChildren<{}>> = ({ children }) => {
  const [error, setError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Função para exibir um erro
  const showError = (message: string) => {
    setError(message);
    setModalVisible(true);
  };

  // Função para ocultar o erro
  const hideError = () => {
    setError(null);
    setModalVisible(false);
  };

  return (
    <ErrorContext.Provider value={{ showError, hideError }}>
      <>
        {!modalVisible && children}
        {/* Popup global */}
        <Modal
          transparent
          animationType="fade"
          visible={modalVisible}
          onRequestClose={hideError}
          statusBarTranslucent
        >
          <View style={styles.modalContainer}>
            <View style={styles.popup}>
              <Text style={styles.title}>Erro</Text>
              <Text style={styles.message}>{error}</Text>
              <TouchableOpacity style={styles.button} onPress={hideError}>
                <Text style={styles.buttonText}>Fechar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </>
    </ErrorContext.Provider>
  );
};

// Hook para acessar o ErrorContext
export const useError = () => {
  const context = useContext(ErrorContext);
  if (context === undefined) {
    throw new Error('useError must be used within an ErrorProvider');
  }
  return context;
};

// Estilos do popup
const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    position: 'absolute', // Torna o modal independente dos elementos abaixo
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10, // Garantindo que fique acima de outros elementos
  },
  popup: {
    width: '90%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 8,
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e53935',
    marginBottom: 10,
  },
  message: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  button: {
    backgroundColor: '#e53935',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 4,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
