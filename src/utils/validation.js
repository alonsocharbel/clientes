// Utilidades de validación
import { validationRules } from '../data/mockData';

export const validateEmail = (email) => {
  const rule = validationRules.email;
  if (!email && rule.required) return rule.message;
  if (email && !rule.pattern.test(email)) return rule.message;
  return null;
};

export const validatePhone = (phone) => {
  const rule = validationRules.phone;
  if (phone && !rule.pattern.test(phone)) return rule.message;
  return null;
};

export const validateRFC = (rfc) => {
  const rule = validationRules.rfc;
  if (rfc && !rule.pattern.test(rfc)) return rule.message;
  return null;
};

export const validateCPF = (cpf) => {
  const rule = validationRules.cpf;
  if (cpf && !rule.pattern.test(cpf)) return rule.message;
  return null;
};

export const validateRequired = (value, fieldName = 'Campo') => {
  if (!value || value.toString().trim() === '') {
    return `${fieldName} es requerido`;
  }
  return null;
};

export const validateMinLength = (value, minLength, fieldName = 'Campo') => {
  if (value && value.length < minLength) {
    return `${fieldName} debe tener al menos ${minLength} caracteres`;
  }
  return null;
};

// Validación por país
export const getValidationRulesByCountry = (country) => {
  const rules = {
    email: validationRules.email,
    name: validationRules.name
  };

  switch (country) {
    case 'MX':
      rules.rfc = validationRules.rfc;
      break;
    case 'BR':
      rules.cpf = validationRules.cpf;
      break;
    case 'CO':
      // Colombia puede usar NIT o cédula
      rules.nit = {
        pattern: /^\d{8,15}-\d$/,
        message: 'NIT debe tener formato válido (12345678-9)'
      };
      break;
    case 'AR':
      rules.cuit = {
        pattern: /^\d{2}-\d{8}-\d$/,
        message: 'CUIT debe tener formato válido (27-12345678-9)'
      };
      break;
    case 'CL':
      rules.rut = {
        pattern: /^\d{1,2}\.\d{3}\.\d{3}-[\dkK]$/,
        message: 'RUT debe tener formato válido (12.345.678-9)'
      };
      break;
    default:
      break;
  }

  return rules;
};

// Validación de formulario completo
export const validateCustomerForm = (data, country) => {
  const errors = {};
  const rules = getValidationRulesByCountry(country);

  // Validar email (siempre requerido)
  const emailError = validateEmail(data.email);
  if (emailError) errors.email = emailError;

  // Validar teléfono si se proporciona
  if (data.phone) {
    const phoneError = validatePhone(data.phone);
    if (phoneError) errors.phone = phoneError;
  }

  // Validar nombre si se proporciona
  if (data.name) {
    const nameError = validateMinLength(data.name, 2, 'Nombre');
    if (nameError) errors.name = nameError;
  }

  // Validaciones fiscales por país
  if (country === 'MX' && data.rfc) {
    const rfcError = validateRFC(data.rfc);
    if (rfcError) errors.rfc = rfcError;
  }

  if (country === 'BR' && data.cpf) {
    const cpfError = validateCPF(data.cpf);
    if (cpfError) errors.cpf = cpfError;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export default {
  validateEmail,
  validatePhone,
  validateRFC,
  validateCPF,
  validateRequired,
  validateMinLength,
  getValidationRulesByCountry,
  validateCustomerForm
};
