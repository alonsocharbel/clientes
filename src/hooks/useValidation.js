// Hook para validación de formularios
import { useState, useCallback } from 'react';
import { validationRules } from '../data/mockData';

export const useValidation = (initialValues = {}) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateField = useCallback((name, value, rules = {}) => {
    const fieldRules = { ...validationRules[name], ...rules };
    const errors = [];

    // Required validation
    if (fieldRules.required && (!value || value.toString().trim() === '')) {
      errors.push('Este campo es requerido');
    }

    // Pattern validation
    if (value && fieldRules.pattern && !fieldRules.pattern.test(value)) {
      errors.push(fieldRules.message || 'Formato inválido');
    }

    // MinLength validation
    if (value && fieldRules.minLength && value.length < fieldRules.minLength) {
      errors.push(`Debe tener al menos ${fieldRules.minLength} caracteres`);
    }

    // Custom validation function
    if (value && fieldRules.validate && typeof fieldRules.validate === 'function') {
      const customError = fieldRules.validate(value, values);
      if (customError) {
        errors.push(customError);
      }
    }

    return errors;
  }, [values]);

  const setValue = useCallback((name, value) => {
    setValues(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: undefined
      }));
    }
  }, [errors]);

  const setFieldTouched = useCallback((name, isTouched = true) => {
    setTouched(prev => ({
      ...prev,
      [name]: isTouched
    }));
  }, []);

  const validateForm = useCallback((customRules = {}) => {
    const newErrors = {};
    let isValid = true;

    // Validate all fields
    Object.keys(values).forEach(fieldName => {
      const fieldErrors = validateField(fieldName, values[fieldName], customRules[fieldName]);
      if (fieldErrors.length > 0) {
        newErrors[fieldName] = fieldErrors[0]; // Show first error only
        isValid = false;
      }
    });

    // Validate required fields that might not be in values yet
    Object.keys(validationRules).forEach(fieldName => {
      if (validationRules[fieldName].required && !values[fieldName]) {
        newErrors[fieldName] = 'Este campo es requerido';
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [values, validateField]);

  const validateOnBlur = useCallback((name, customRules = {}) => {
    setFieldTouched(name, true);
    const fieldErrors = validateField(name, values[name], customRules[name]);
    
    setErrors(prev => ({
      ...prev,
      [name]: fieldErrors.length > 0 ? fieldErrors[0] : undefined
    }));

    return fieldErrors.length === 0;
  }, [values, validateField, setFieldTouched]);

  const reset = useCallback((newValues = {}) => {
    setValues(newValues);
    setErrors({});
    setTouched({});
  }, []);

  const getFieldProps = useCallback((name, customRules = {}) => {
    return {
      name,
      value: values[name] || '',
      onChange: (e) => setValue(name, e.target.value),
      onBlur: () => validateOnBlur(name, customRules),
      error: touched[name] && errors[name],
      hasError: touched[name] && !!errors[name]
    };
  }, [values, errors, touched, setValue, validateOnBlur]);

  const isFieldValid = useCallback((name) => {
    return !errors[name];
  }, [errors]);

  const hasErrors = Object.keys(errors).some(key => !!errors[key]);
  const isFormValid = !hasErrors;

  return {
    values,
    errors,
    touched,
    setValue,
    setFieldTouched,
    validateForm,
    validateOnBlur,
    validateField,
    reset,
    getFieldProps,
    isFieldValid,
    isFormValid,
    hasErrors
  };
};

export default useValidation;
