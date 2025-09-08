import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { colors } from '../../assets/theme';

// Tipos para estado de carregamento
export interface LoadingStateProps {
  isLoading?: boolean;
  message?: string;
  size?: 'small' | 'large';
  color?: string;
  style?: any;
  textStyle?: any;
  showMessage?: boolean;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  isLoading = true,
  message = 'Carregando...',
  size = 'large',
  color,
  style,
  textStyle,
  showMessage = true,
}) => {
  if (!isLoading) return null;

  const indicatorColor = color || colors.primary || '#007AFF';

  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator size={size} color={indicatorColor} />
      {showMessage && message && (
        <Text style={[styles.message, textStyle]}>{message}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  message: {
    marginTop: 12,
    fontSize: 16,
    color: colors.text || '#333333',
    textAlign: 'center',
  },
});

export default LoadingState;