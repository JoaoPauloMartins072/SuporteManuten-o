import { useState, useCallback, useMemo } from 'react';

// Tipos para validação
export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean;
  message?: string;
}

export interface ValidationRules {
  [key: string]: ValidationRule;
}

export interface ValidationError {
  field: string;
  message: string;
  value: any;
}

export interface ValidationState {
  errors: ValidationError[];
  isValid: boolean;
  isDirty: boolean;
  touched: Set<string>;
}

export interface FormValidationConfig {
  rules: ValidationRules;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  validateOnSubmit?: boolean;
}

// Hook principal de validação
export const useFormValidation = (config: FormValidationConfig) => {
  const {
    rules,
    validateOnChange = true,
    validateOnBlur = true,
    validateOnSubmit = true
  } = config;

  const [validationState, setValidationState] = useState<ValidationState>({
    errors: [],
    isValid: true,
    isDirty: false,
    touched: new Set()
  });

  // Função para validar um campo específico
  const validateField = useCallback((field: string, value: any): ValidationError | null => {
    const rule = rules[field];
    if (!rule) return null;

    // Validação de campo obrigatório
    if (rule.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
      return {
        field,
        message: rule.message || `${field} é obrigatório`,
        value
      };
    }

    // Validação de comprimento mínimo
    if (rule.minLength && value && value.length < rule.minLength) {
      return {
        field,
        message: rule.message || `${field} deve ter pelo menos ${rule.minLength} caracteres`,
        value
      };
    }

    // Validação de comprimento máximo
    if (rule.maxLength && value && value.length > rule.maxLength) {
      return {
        field,
        message: rule.message || `${field} deve ter no máximo ${rule.maxLength} caracteres`,
        value
      };
    }

    // Validação de padrão (regex)
    if (rule.pattern && value && !rule.pattern.test(value)) {
      return {
        field,
        message: rule.message || `${field} tem formato inválido`,
        value
      };
    }

    // Validação customizada
    if (rule.custom && !rule.custom(value)) {
      return {
        field,
        message: rule.message || `${field} é inválido`,
        value
      };
    }

    return null;
  }, [rules]);

  // Função para validar todos os campos
  const validateAll = useCallback((formData: Record<string, any>): ValidationError[] => {
    const errors: ValidationError[] = [];
    
    Object.keys(rules).forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) {
        errors.push(error);
      }
    });

    return errors;
  }, [rules, validateField]);

  // Função para validar formulário
  const validate = useCallback((formData: Record<string, any>): boolean => {
    const errors = validateAll(formData);
    
    setValidationState(prev => ({
      ...prev,
      errors,
      isValid: errors.length === 0,
      isDirty: true
    }));

    return errors.length === 0;
  }, [validateAll]);

  // Função para validar campo individual
  const validateSingleField = useCallback((field: string, value: any): boolean => {
    const error = validateField(field, value);
    
    setValidationState(prev => {
      const newErrors = prev.errors.filter(e => e.field !== field);
      if (error) {
        newErrors.push(error);
      }
      
      return {
        ...prev,
        errors: newErrors,
        isValid: newErrors.length === 0,
        isDirty: true
      };
    });

    return !error;
  }, [validateField]);

  // Função para marcar campo como tocado
  const touchField = useCallback((field: string) => {
    setValidationState(prev => ({
      ...prev,
      touched: new Set([...prev.touched, field])
    }));
  }, []);

  // Função para limpar erros
  const clearErrors = useCallback(() => {
    setValidationState(prev => ({
      ...prev,
      errors: [],
      isValid: true
    }));
  }, []);

  // Função para resetar validação
  const reset = useCallback(() => {
    setValidationState({
      errors: [],
      isValid: true,
      isDirty: false,
      touched: new Set()
    });
  }, []);

  // Função para obter erro de um campo específico
  const getFieldError = useCallback((field: string): string | null => {
    const error = validationState.errors.find(e => e.field === field);
    return error ? error.message : null;
  }, [validationState.errors]);

  // Função para verificar se campo tem erro
  const hasFieldError = useCallback((field: string): boolean => {
    return validationState.errors.some(e => e.field === field);
  }, [validationState.errors]);

  // Função para verificar se campo foi tocado
  const isFieldTouched = useCallback((field: string): boolean => {
    return validationState.touched.has(field);
  }, [validationState.touched]);

  // Função para verificar se deve mostrar erro
  const shouldShowError = useCallback((field: string): boolean => {
    return hasFieldError(field) && isFieldTouched(field);
  }, [hasFieldError, isFieldTouched]);

  // Validação automática em mudanças
  const handleFieldChange = useCallback((field: string, value: any) => {
    if (validateOnChange) {
      validateSingleField(field, value);
    }
  }, [validateOnChange, validateSingleField]);

  // Validação automática em blur
  const handleFieldBlur = useCallback((field: string, value: any) => {
    touchField(field);
    if (validateOnBlur) {
      validateSingleField(field, value);
    }
  }, [validateOnBlur, validateSingleField, touchField, validateSingleField]);

  // Validação automática em submit
  const handleSubmit = useCallback((formData: Record<string, any>): boolean => {
    if (validateOnSubmit) {
      return validate(formData);
    }
    return true;
  }, [validateOnSubmit, validate]);

  // Valores computados
  const hasErrors = useMemo(() => validationState.errors.length > 0, [validationState.errors]);
  const errorCount = useMemo(() => validationState.errors.length, [validationState.errors]);

  return {
    // Estado
    errors: validationState.errors,
    isValid: validationState.isValid,
    isDirty: validationState.isDirty,
    hasErrors,
    errorCount,
    
    // Funções de validação
    validate,
    validateField: validateSingleField,
    validateAll,
    
    // Funções de controle
    touchField,
    clearErrors,
    reset,
    
    // Funções de consulta
    getFieldError,
    hasFieldError,
    isFieldTouched,
    shouldShowError,
    
    // Handlers automáticos
    handleFieldChange,
    handleFieldBlur,
    handleSubmit
  };
};

export default useFormValidation;