import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

interface DatePickerMobileProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  mode?: 'date' | 'time' | 'datetime';
}

/**
 * DatePicker para React Native (iOS/Android)
 * Usa react-native-modal-datetime-picker que funciona perfeitamente no mobile
 */
const DatePickerMobile: React.FC<DatePickerMobileProps> = ({
  value,
  onChange,
  placeholder = 'Selecione uma data',
  label,
  disabled = false,
  minDate,
  maxDate,
  mode = 'date',
}) => {
  const [showPicker, setShowPicker] = useState(false);

  const handleDateChange = (selectedDate: Date) => {
    setShowPicker(false);
    onChange(selectedDate);
  };

  const showDatePicker = () => {
    if (!disabled) {
      setShowPicker(true);
    }
  };

  const hideDatePicker = () => {
    setShowPicker(false);
  };

  const formatDate = (date: Date | null): string => {
    if (!date) return placeholder;
    
    try {
      switch (mode) {
        case 'time':
          return date.toLocaleTimeString('pt-BR', { 
            hour: '2-digit', 
            minute: '2-digit' 
          });
        case 'datetime':
          return date.toLocaleString('pt-BR', { 
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit', 
            minute: '2-digit' 
          });
        default:
          return date.toLocaleDateString('pt-BR', { 
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          });
      }
    } catch (error) {
      return placeholder;
    }
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      
      <TouchableOpacity
        style={[styles.input, disabled && styles.disabled]}
        onPress={showDatePicker}
        disabled={disabled}
        activeOpacity={0.7}
      >
        <Text style={[
          styles.inputText,
          !value && styles.placeholder,
          disabled && styles.disabledText
        ]}>
          {formatDate(value)}
        </Text>
      </TouchableOpacity>

      <DateTimePickerModal
        isVisible={showPicker}
        mode={mode}
        onConfirm={handleDateChange}
        onCancel={hideDatePicker}
        date={value || new Date()}
        minimumDate={minDate}
        maximumDate={maxDate}
        locale="pt-BR"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    minHeight: 48,
    justifyContent: 'center',
  },
  inputText: {
    fontSize: 16,
    color: '#333',
  },
  placeholder: {
    color: '#999',
  },
  disabled: {
    backgroundColor: '#f5f5f5',
    borderColor: '#e0e0e0',
  },
  disabledText: {
    color: '#999',
  },
});

export default DatePickerMobile;
