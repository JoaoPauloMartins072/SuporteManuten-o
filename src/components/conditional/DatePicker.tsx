import React from 'react';
import { Platform } from 'react-native';
import DatePickerMobile from '../mobile/DatePickerMobile';
import DatePickerWeb from '../web/DatePickerWeb';

interface DatePickerProps {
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
 * DatePicker híbrido que escolhe automaticamente entre mobile e web
 * Mobile: usa react-native-modal-datetime-picker (funciona perfeitamente)
 * Web: usa input HTML nativo (funciona perfeitamente)
 */
const DatePicker: React.FC<DatePickerProps> = (props) => {
  // Detecção simples e direta da plataforma
  const isWeb = Platform.OS === 'web';
  
  if (isWeb) {
    return <DatePickerWeb {...props} />;
  } else {
    return <DatePickerMobile {...props} />;
  }
};

export default DatePicker;
