import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { usePlatform } from '../../hooks/usePlatform';
import DatePicker from './DatePicker';

/**
 * Componente de demonstração para testar o DatePicker híbrido
 * Mostra informações da plataforma e permite testar o DatePicker
 */
const DatePickerDemo: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const { isMobile, isWeb, platform, shouldUseMobileUI } = usePlatform();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔧 DatePicker Híbrido - Demo</Text>
      
      {/* Informações da Plataforma */}
      <View style={styles.platformInfo}>
        <Text style={styles.subtitle}>📱 Informações da Plataforma:</Text>
        <Text style={styles.info}>• Plataforma: {platform}</Text>
        <Text style={styles.info}>• É Mobile: {isMobile ? '✅ Sim' : '❌ Não'}</Text>
        <Text style={styles.info}>• É Web: {isWeb ? '✅ Sim' : '❌ Não'}</Text>
        <Text style={styles.info}>• Usar UI Mobile: {shouldUseMobileUI() ? '✅ Sim' : '❌ Não'}</Text>
      </View>

      {/* DatePicker */}
      <View style={styles.datePickerSection}>
        <Text style={styles.subtitle}>📅 DatePicker:</Text>
        <DatePicker
          value={selectedDate}
          onChange={setSelectedDate}
          label="Selecione uma data"
          placeholder="Clique para selecionar"
          mode="date"
        />
        
        {selectedDate && (
          <Text style={styles.selectedDate}>
            Data selecionada: {selectedDate.toLocaleDateString('pt-BR')}
          </Text>
        )}
      </View>

      {/* Instruções */}
      <View style={styles.instructions}>
        <Text style={styles.subtitle}>💡 Como Funciona:</Text>
        <Text style={styles.instruction}>
          • No <Text style={styles.highlight}>Mobile</Text>: Usa DateTimePicker nativo
        </Text>
        <Text style={styles.instruction}>
          • No <Text style={styles.highlight}>Web</Text>: Usa input HTML5 nativo
        </Text>
        <Text style={styles.instruction}>
          • <Text style={styles.highlight}>Automático</Text>: Escolhe baseado na plataforma
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    margin: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3f4a8e',
    textAlign: 'center',
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    marginTop: 20,
  },
  platformInfo: {
    backgroundColor: '#e3f2fd',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  info: {
    fontSize: 14,
    color: '#1976d2',
    marginBottom: 4,
  },
  datePickerSection: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  selectedDate: {
    fontSize: 16,
    color: '#4caf50',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 12,
    padding: 8,
    backgroundColor: '#e8f5e8',
    borderRadius: 6,
  },
  instructions: {
    backgroundColor: '#fff3e0',
    padding: 16,
    borderRadius: 8,
  },
  instruction: {
    fontSize: 14,
    color: '#f57c00',
    marginBottom: 6,
  },
  highlight: {
    fontWeight: 'bold',
    color: '#e65100',
  },
});

export default DatePickerDemo;
