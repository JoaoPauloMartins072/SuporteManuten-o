import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface DatePickerWebProps {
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
 * DatePicker para React Native Web
 * Usa input HTML nativo que funciona perfeitamente no navegador
 */
const DatePickerWeb: React.FC<DatePickerWebProps> = ({
  value,
  onChange,
  placeholder = 'Selecione uma data',
  label,
  disabled = false,
  minDate,
  maxDate,
  mode = 'date',
}) => {
  const formatDateForInput = (date: Date | null): string => {
    if (!date) return '';
    try {
      switch (mode) {
        case 'time':
          return date.toTimeString().slice(0, 5); // HH:mm
        case 'datetime':
          return date.toISOString().slice(0, 16); // yyyy-MM-ddTHH:mm
        default:
          return date.toISOString().slice(0, 10); // yyyy-MM-dd
      }
    } catch (error) {
      return '';
    }
  };

  const getInputType = () => {
    switch (mode) {
      case 'time': return 'time';
      case 'datetime': return 'datetime-local';
      default: return 'date';
    }
  };

  const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value;
    if (inputValue) {
      const newDate = new Date(inputValue);
      onChange(newDate);
    } else {
      onChange(null);
    }
  };

  const getMinMaxAttributes = () => {
    const attrs: any = {};
    if (minDate) attrs.min = formatDateForInput(minDate);
    if (maxDate) attrs.max = formatDateForInput(maxDate);
    return attrs;
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <input
        type={getInputType()}
        value={formatDateForInput(value)}
        onChange={handleDateChange}
        placeholder={placeholder}
        disabled={disabled}
        style={{
          width: '100%',
          padding: '12px 16px',
          border: '1px solid #ddd',
          borderRadius: '8px',
          fontSize: '16px',
          backgroundColor: disabled ? '#f5f5f5' : '#fff',
          color: disabled ? '#999' : '#333',
          minHeight: '48px',
          boxSizing: 'border-box'
        }}
        {...getMinMaxAttributes()}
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
});

export default DatePickerWeb;
