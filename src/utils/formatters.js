// Utilidades de formato
import { countriesConfig } from '../data/mockData';

// Formatear fechas en español
export const formatDate = (dateString, options = {}) => {
  const date = new Date(dateString);
  const defaultOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  
  return date.toLocaleDateString('es-ES', { ...defaultOptions, ...options });
};

// Formatear fecha relativa (hace X tiempo)
export const formatRelativeDate = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffMs / (1000 * 60));

  if (diffMinutes < 1) return 'Ahora mismo';
  if (diffMinutes < 60) return `Hace ${diffMinutes} min`;
  if (diffHours < 24) return `Hace ${diffHours}h`;
  if (diffDays < 7) return `Hace ${diffDays} días`;
  if (diffDays < 30) return `Hace ${Math.floor(diffDays / 7)} semanas`;
  if (diffDays < 365) return `Hace ${Math.floor(diffDays / 30)} meses`;
  
  return `Hace ${Math.floor(diffDays / 365)} años`;
};

// Formatear moneda por país
export const formatCurrency = (amount, country = 'MX') => {
  const config = countriesConfig[country];
  const currency = config?.currency || 'MXN';
  
  const currencyMap = {
    MXN: { symbol: '$', locale: 'es-MX' },
    BRL: { symbol: 'R$', locale: 'pt-BR' },
    COP: { symbol: '$', locale: 'es-CO' },
    ARS: { symbol: '$', locale: 'es-AR' },
    CLP: { symbol: '$', locale: 'es-CL' }
  };
  
  const formatConfig = currencyMap[currency] || currencyMap.MXN;
  
  return new Intl.NumberFormat(formatConfig.locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2
  }).format(amount);
};

// Formatear teléfono
export const formatPhoneNumber = (phone, country = 'MX') => {
  if (!phone) return '';
  
  // Si ya está formateado, devolverlo
  if (phone.includes(' ')) return phone;
  
  // Formatear según país
  const config = countriesConfig[country];
  const phoneCode = config?.phoneCode || '+52';
  
  // Remover código de país si está presente
  let cleanPhone = phone.replace(/^\+\d{1,3}/, '').replace(/\s/g, '');
  
  // Formatear según longitud (asumiendo números mexicanos como default)
  if (cleanPhone.length === 10) {
    return `${phoneCode} ${cleanPhone.slice(0, 2)} ${cleanPhone.slice(2, 6)} ${cleanPhone.slice(6)}`;
  }
  
  return phone; // Devolver original si no se puede formatear
};

// Formatear ID fiscal según país
export const formatFiscalId = (id, type, country) => {
  if (!id) return '';
  
  switch (country) {
    case 'MX':
      if (type === 'rfc') {
        // RFC ya viene en formato correcto
        return id.toUpperCase();
      }
      break;
    case 'BR':
      if (type === 'cpf') {
        // Formatear CPF: 123.456.789-10
        const cleanCpf = id.replace(/\D/g, '');
        if (cleanCpf.length === 11) {
          return `${cleanCpf.slice(0, 3)}.${cleanCpf.slice(3, 6)}.${cleanCpf.slice(6, 9)}-${cleanCpf.slice(9)}`;
        }
      }
      if (type === 'cnpj') {
        // Formatear CNPJ: 12.345.678/0001-90
        const cleanCnpj = id.replace(/\D/g, '');
        if (cleanCnpj.length === 14) {
          return `${cleanCnpj.slice(0, 2)}.${cleanCnpj.slice(2, 5)}.${cleanCnpj.slice(5, 8)}/${cleanCnpj.slice(8, 12)}-${cleanCnpj.slice(12)}`;
        }
      }
      break;
    case 'AR':
      if (type === 'cuit') {
        // Formatear CUIT: 27-12345678-9
        const cleanCuit = id.replace(/\D/g, '');
        if (cleanCuit.length === 11) {
          return `${cleanCuit.slice(0, 2)}-${cleanCuit.slice(2, 10)}-${cleanCuit.slice(10)}`;
        }
      }
      break;
    case 'CL':
      if (type === 'rut') {
        // Formatear RUT: 12.345.678-9
        const cleanRut = id.replace(/\D/g, '');
        if (cleanRut.length >= 8) {
          const body = cleanRut.slice(0, -1);
          const digit = cleanRut.slice(-1);
          if (body.length === 7) {
            return `${body.slice(0, 1)}.${body.slice(1, 4)}.${body.slice(4)}-${digit}`;
          } else if (body.length === 8) {
            return `${body.slice(0, 2)}.${body.slice(2, 5)}.${body.slice(5)}-${digit}`;
          }
        }
      }
      break;
  }
  
  return id;
};

// Capitalizar primera letra
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

// Formatear nombre completo
export const formatFullName = (firstName, lastName) => {
  const name = firstName ? capitalize(firstName.trim()) : '';
  const surname = lastName ? capitalize(lastName.trim()) : '';
  
  if (name && surname) return `${name} ${surname}`;
  if (name) return name;
  if (surname) return surname;
  
  return 'Sin nombre';
};

// Truncar texto
export const truncateText = (text, maxLength = 50) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
};

// Formatear dirección completa
export const formatAddress = (address) => {
  if (!address) return '';
  
  const parts = [];
  if (address.street) parts.push(address.street);
  if (address.neighborhood) parts.push(address.neighborhood);
  if (address.city) parts.push(address.city);
  if (address.state) parts.push(address.state);
  if (address.zipCode) parts.push(address.zipCode);
  
  return parts.join(', ');
};

// Formatear nivel de lealtad
export const formatLoyaltyLevel = (level) => {
  const levels = {
    bronze: 'Bronce',
    silver: 'Plata',
    gold: 'Oro'
  };
  
  return levels[level] || 'Sin nivel';
};

// Formatear estado de riesgo
export const formatRiskLevel = (level) => {
  const levels = {
    low: 'Bajo',
    medium: 'Medio',
    high: 'Alto'
  };
  
  return levels[level] || 'Desconocido';
};

// Formatear porcentaje
export const formatPercentage = (value, decimals = 1) => {
  return `${value.toFixed(decimals)}%`;
};

// Formatear números grandes (1.2K, 1.5M, etc)
export const formatNumber = (num) => {
  if (num < 1000) return num.toString();
  if (num < 1000000) return `${(num / 1000).toFixed(1)}K`;
  return `${(num / 1000000).toFixed(1)}M`;
};

export default {
  formatDate,
  formatRelativeDate,
  formatCurrency,
  formatPhoneNumber,
  formatFiscalId,
  capitalize,
  formatFullName,
  truncateText,
  formatAddress,
  formatLoyaltyLevel,
  formatRiskLevel,
  formatPercentage,
  formatNumber
};
