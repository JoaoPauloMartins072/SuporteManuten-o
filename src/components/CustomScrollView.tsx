import React, { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { colors } from '../../assets/theme';

const CustomScrollView: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <GestureHandlerRootView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollView}>
        {children}
      </ScrollView>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    paddingVertical: 20,
    paddingHorizontal: 10,
  },
  // Estilos da barra de rolagem
  scrollbar: {
    width: 8,
    backgroundColor: colors.secondary, // Cor da trilha
    borderRadius: 10,
  },
  scrollbarThumb: {
    backgroundColor: colors.primary, // Cor da barra
    borderRadius: 10,
  },
});

export default CustomScrollView;
