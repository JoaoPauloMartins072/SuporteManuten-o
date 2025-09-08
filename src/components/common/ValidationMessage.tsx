import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// Tipos para mensagem de validação
export interface ValidationMessageProps {
  message: string;
  type?: 'error' | 'warning' | 'info' | 'success';
  visible: boolean;
  style?: any;
  textStyle?: any;
}

// Componente de mensagem de validação
export const ValidationMessage: React.FC<ValidationMessageProps> = ({
  message,
  type = 'warning',
  visible,
  style,
  textStyle
}) => {
  if (!visible || !message) return null;

  return (
    <View style={[styles.container, styles[`${type}Container`], style]}>
      <Text style={[styles.text, styles[`${type}Text`], textStyle]}>
        {message}
      </Text>
    </View>
  );
};

// Estilos para diferentes tipos de mensagem
const styles = StyleSheet.create({
  container: {
    padding: 10,
    marginTop: 10,
    borderRadius: 5,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
  
  // Estilos para warning
  warningContainer: {
    backgroundColor: '#fff3cd',
    borderColor: '#ffeaa7',
  },
  warningText: {
    color: '#856404',
  },
  
  // Estilos para error
  errorContainer: {
    backgroundColor: '#f8d7da',
    borderColor: '#f5c6cb',
  },
  errorText: {
    color: '#721c24',
  },
  
  // Estilos para info
  infoContainer: {
    backgroundColor: '#d1ecf1',
    borderColor: '#bee5eb',
  },
  infoText: {
    color: '#0c5460',
  },
  
  // Estilos para success
  successContainer: {
    backgroundColor: '#d4edda',
    borderColor: '#c3e6cb',
  },
  successText: {
    color: '#155724',
  },
});

export default ValidationMessage;