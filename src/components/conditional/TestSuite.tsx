import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import PlatformTest from './PlatformTest';
import DatePicker from './DatePicker';

/**
 * Suite de testes para verificar o sistema híbrido
 * Inclui detecção de plataforma e DatePicker
 */
const TestSuite: React.FC = () => {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🧪 Suite de Testes - Sistema Híbrido</Text>
      
      {/* Teste de Detecção de Plataforma */}
      <PlatformTest />
      
      {/* Teste do DatePicker */}
      <DatePickerTest />
    </ScrollView>
  );
};

/**
 * Componente de teste específico para o DatePicker
 */
const DatePickerTest: React.FC = () => {
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = React.useState<Date | null>(null);

  return (
    <View style={styles.testContainer}>
      <Text style={styles.testTitle}>📅 Teste do DatePicker Híbrido</Text>
      
      {/* Teste de Data */}
      <View style={styles.testSection}>
        <Text style={styles.sectionTitle}>Seleção de Data:</Text>
        <DatePicker
          value={selectedDate}
          onChange={setSelectedDate}
          label="Data de Início"
          placeholder="Selecione uma data"
          mode="date"
        />
        {selectedDate && (
          <Text style={styles.resultText}>
            ✅ Data selecionada: {selectedDate.toLocaleDateString('pt-BR')}
          </Text>
        )}
      </View>

      {/* Teste de Horário */}
      <View style={styles.testSection}>
        <Text style={styles.sectionTitle}>Seleção de Horário:</Text>
        <DatePicker
          value={selectedTime}
          onChange={setSelectedTime}
          label="Horário de Início"
          placeholder="Selecione um horário"
          mode="time"
        />
        {selectedTime && (
          <Text style={styles.resultText}>
            ✅ Horário selecionado: {selectedTime.toLocaleTimeString('pt-BR')}
          </Text>
        )}
      </View>

      {/* Instruções */}
      <View style={styles.instructions}>
        <Text style={styles.instructionsTitle}>💡 Como Testar:</Text>
        <Text style={styles.instruction}>
          • <Text style={styles.highlight}>Mobile</Text>: Deve abrir o picker nativo
        </Text>
        <Text style={styles.instruction}>
          • <Text style={styles.highlight}>Web</Text>: Deve abrir um modal com input HTML5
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
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3f4a8e',
    textAlign: 'center',
    marginVertical: 20,
  },
  testContainer: {
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    margin: 16,
    marginTop: 0,
  },
  testTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  testSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  resultText: {
    fontSize: 14,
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
    marginTop: 16,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f57c00',
    marginBottom: 12,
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

export default TestSuite;
