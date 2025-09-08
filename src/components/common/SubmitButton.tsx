import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors } from '../../assets/theme';

// Tipos para o botão de submit
export interface SubmitButtonProps {
  onPress: () => void;
  isSubmitting?: boolean;
  isSubmitted?: boolean;
  isDisabled?: boolean;
  text?: string;
  submittingText?: string;
  submittedText?: string;
  style?: any;
  textStyle?: any;
  disabledStyle?: any;
  disabledTextStyle?: any;
}

export const SubmitButton: React.FC<SubmitButtonProps> = ({
  onPress,
  isSubmitting = false,
  isSubmitted = false,
  isDisabled = false,
  text = 'Enviar',
  submittingText = 'Enviando...',
  submittedText = 'Enviado',
  style,
  textStyle,
  disabledStyle,
  disabledTextStyle,
}) => {
  // Determinar o texto do botão
  const getButtonText = () => {
    if (isSubmitting) return submittingText;
    if (isSubmitted) return submittedText;
    return text;
  };

  // Determinar se o botão está desabilitado
  const isButtonDisabled = isDisabled || isSubmitting;

  // Determinar as cores baseadas no estado
  const getButtonColors = () => {
    if (isSubmitted) {
      return {
        backgroundColor: colors.success || '#4CAF50',
        textColor: '#FFFFFF',
      };
    }
    if (isSubmitting) {
      return {
        backgroundColor: colors.primary || '#007AFF',
        textColor: '#FFFFFF',
      };
    }
    if (isButtonDisabled) {
      return {
        backgroundColor: '#E0E0E0',
        textColor: '#9E9E9E',
      };
    }
    return {
      backgroundColor: colors.primary || '#007AFF',
      textColor: '#FFFFFF',
    };
  };

  const buttonColors = getButtonColors();

  return (
    <TouchableOpacity
      style={[
        styles.button,
        {
          backgroundColor: buttonColors.backgroundColor,
        },
        isButtonDisabled && (disabledStyle || styles.disabledButton),
        style,
      ]}
      onPress={onPress}
      disabled={isButtonDisabled}
      activeOpacity={isButtonDisabled ? 1 : 0.7}
    >
      {isSubmitting && (
        <ActivityIndicator
          size="small"
          color={buttonColors.textColor}
          style={styles.loader}
        />
      )}
      <Text
        style={[
          styles.buttonText,
          {
            color: buttonColors.textColor,
          },
          isButtonDisabled && (disabledTextStyle || styles.disabledText),
          textStyle,
        ]}
      >
        {getButtonText()}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    minHeight: 48,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  loader: {
    marginRight: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  disabledText: {
    opacity: 0.7,
  },
});

export default SubmitButton;