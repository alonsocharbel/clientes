// Datos mock adicionales para el simulador T1 Clientes

// Timeline de eventos para clientes
export const mockTimeline = {
  'cust_001': [
    {
      id: 'event_001_1',
      type: 'order',
      title: 'Pedido #1089 completado',
      description: 'Compra de $1,250 MXN - 3 productos',
      date: '2024-11-15T10:30:00Z',
      status: 'completed',
      icon: '📦'
    },
    {
      id: 'event_001_2',
      type: 'payment',
      title: 'Pago exitoso VISA *1234',
      description: 'Cargo de $1,250 MXN procesado correctamente',
      date: '2024-11-15T10:25:00Z',
      status: 'success',
      icon: '💳'
    },
    {
      id: 'event_001_3',
      type: 'loyalty',
      title: 'Puntos otorgados',
      description: '+125 puntos de lealtad',
      date: '2024-11-15T10:35:00Z',
      status: 'success',
      icon: '⭐'
    },
    {
      id: 'event_001_4',
      type: 'shipping',
      title: 'Envío entregado',
      description: 'DHL entregó en Av. Insurgentes Sur 1234',
      date: '2024-11-18T14:20:00Z',
      status: 'delivered',
      icon: '🚛'
    },
    {
      id: 'event_001_5',
      type: 'communication',
      title: 'Email enviado',
      description: 'Newsletter de productos nuevos - Abierto',
      date: '2024-11-20T09:15:00Z',
      status: 'opened',
      icon: '📧'
    }
  ],
  'cust_002': [
    {
      id: 'event_002_1',
      type: 'order',
      title: 'Pedido B2B #2045 procesado',
      description: 'Orden mayorista de $8,500 MXN - 50 unidades',
      date: '2024-11-20T16:45:00Z',
      status: 'processing',
      icon: '📦'
    },
    {
      id: 'event_002_2',
      type: 'payment',
      title: 'Transferencia bancaria recibida',
      description: 'Pago empresarial procesado',
      date: '2024-11-20T14:30:00Z',
      status: 'success',
      icon: '🏦'
    }
  ],
  'cust_006': [
    {
      id: 'event_006_1',
      type: 'alert',
      title: 'Contracargo reportado',
      description: 'Cliente disputó cargo de $800 MXN',
      date: '2024-10-05T16:20:00Z',
      status: 'disputed',
      icon: '⚠️'
    },
    {
      id: 'event_006_2',
      type: 'payment',
      title: 'Pago rechazado',
      description: 'Tarjeta VISA *5555 declinada - Fondos insuficientes',
      date: '2024-09-28T11:15:00Z',
      status: 'failed',
      icon: '❌'
    }
  ]
};

// Segmentos predefinidos
export const mockSegments = [
  {
    id: 'seg_001',
    name: 'VIP Clientes',
    description: 'Clientes con gasto total > $20,000 MXN',
    criteria: 'totalSpent > 20000',
    customerCount: 3,
    type: 'dynamic',
    lastUpdated: '2024-11-21T08:00:00Z',
    color: '#DB3B2B'
  },
  {
    id: 'seg_002',
    name: 'Clientes CDMX',
    description: 'Todos los clientes de Ciudad de México',
    criteria: 'city = "Ciudad de México"',
    customerCount: 4,
    type: 'dynamic',
    lastUpdated: '2024-11-20T15:30:00Z',
    color: '#39B54A'
  },
  {
    id: 'seg_003',
    name: 'Inactivos 90+ días',
    description: 'Sin compras en los últimos 90 días',
    criteria: 'lastOrderDate < 90_days_ago',
    customerCount: 1,
    type: 'dynamic',
    lastUpdated: '2024-11-21T09:15:00Z',
    color: '#F15A29'
  },
  {
    id: 'seg_004',
    name: 'Clientes B2B',
    description: 'Personas morales y mayoristas',
    criteria: 'personType = "PM" OR tags CONTAINS "B2B"',
    customerCount: 2,
    type: 'manual',
    lastUpdated: '2024-11-18T12:00:00Z',
    color: '#2980B9'
  }
];

// Métodos de pago mock
export const mockPaymentMethods = {
  'visa_1234': {
    type: 'card',
    brand: 'visa',
    last4: '1234',
    expiryMonth: '12',
    expiryYear: '2026',
    isDefault: true
  },
  'mastercard_5678': {
    type: 'card',
    brand: 'mastercard',
    last4: '5678',
    expiryMonth: '08',
    expiryYear: '2025',
    isDefault: false
  },
  'pix': {
    type: 'digital_wallet',
    brand: 'pix',
    identifier: 'PIX Instantâneo',
    isDefault: true
  },
  'efecty': {
    type: 'cash',
    brand: 'efecty',
    identifier: 'Pago en efectivo',
    isDefault: true
  }
};

// Duplicados sugeridos
export const mockDuplicates = [
  {
    id: 'dup_001',
    customer1: {
      id: 'cust_011',
      name: 'María Elena',
      email: 'maria.e.rodriguez@hotmail.com',
      phone: '+52 55 1234 5679',
      source: 'Online'
    },
    customer2: {
      id: 'cust_001',
      name: 'María Elena',
      email: 'maria.rodriguez@gmail.com',
      phone: '+52 55 1234 5678',
      source: 'POS'
    },
    similarity: 95,
    matchingFields: ['name', 'phone', 'address'],
    confidence: 'high',
    status: 'pending'
  },
  {
    id: 'dup_002',
    customer1: {
      id: 'cust_012',
      name: 'Juan Ramirez',
      email: 'j.ramirez@empresa.co',
      phone: '+57 1 234 5678',
      source: 'Marketplace'
    },
    customer2: {
      id: 'cust_004',
      name: 'Juan Carlos Ramírez',
      email: 'jcramirez@correo.co',
      phone: '+57 1 234 5678',
      source: 'Online'
    },
    similarity: 88,
    matchingFields: ['phone', 'name'],
    confidence: 'medium',
    status: 'pending'
  }
];

// Clientes automáticos pendientes
export const mockAutoCustomers = [
  {
    id: 'auto_001',
    name: 'Ricardo Morales',
    email: 'ricardo.morales@temp.com',
    phone: '+52 55 9999 1111',
    source: 'T1envíos',
    origin: 'Envío generado',
    confidence: 'high',
    data: {
      address: 'Av. Revolución 456, Roma Norte, CDMX',
      createdFrom: 'shipping_label'
    },
    status: 'pending',
    createdAt: '2024-11-20T10:15:00Z'
  },
  {
    id: 'auto_002',
    name: 'Carmen Delgado',
    email: 'cdelgado@marketplace.alias',
    phone: '+52 33 8888 2222',
    source: 'Marketplace',
    origin: 'Pedido MercadoLibre',
    confidence: 'medium',
    data: {
      marketplaceId: 'ML123456789',
      orderId: 'ML-ORDER-456'
    },
    status: 'pending',
    createdAt: '2024-11-19T14:30:00Z'
  }
];

// Métricas del dashboard
export const mockDashboardMetrics = {
  totalCustomers: 10,
  newCustomersThisMonth: 3,
  activeCustomers: 9,
  vipCustomers: 3,
  averageOrderValue: 8547.50,
  totalStoreCredit: 2685.50,
  loyaltyPointsIssued: 22250
};

// Configuración de países LATAM
export const countriesConfig = {
  MX: {
    name: 'México',
    currency: 'MXN',
    fiscalFields: ['rfc', 'curp'],
    phoneCode: '+52',
    addressFormat: 'street,neighborhood,city,state,zipCode'
  },
  BR: {
    name: 'Brasil',
    currency: 'BRL',
    fiscalFields: ['cpf', 'cnpj'],
    phoneCode: '+55',
    addressFormat: 'street,neighborhood,city,state,zipCode'
  },
  CO: {
    name: 'Colombia',
    currency: 'COP',
    fiscalFields: ['nit', 'cedula'],
    phoneCode: '+57',
    addressFormat: 'street,neighborhood,city,state,zipCode'
  },
  AR: {
    name: 'Argentina',
    currency: 'ARS',
    fiscalFields: ['cuit', 'dni'],
    phoneCode: '+54',
    addressFormat: 'street,neighborhood,city,state,zipCode'
  },
  CL: {
    name: 'Chile',
    currency: 'CLP',
    fiscalFields: ['rut'],
    phoneCode: '+56',
    addressFormat: 'street,neighborhood,city,state,zipCode'
  }
};

// Reglas de validación
export const validationRules = {
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Email es requerido y debe ser válido'
  },
  phone: {
    required: false,
    pattern: /^\+\d{1,3}\s\d{2,3}\s\d{4}\s\d{4}$/,
    message: 'Formato recomendado: +52 55 1234 5678'
  },
  rfc: {
    required: true,
    pattern: /^[A-Z]{4}\d{6}[A-Z\d]{3}$/,
    message: 'RFC debe tener formato válido (ABCD123456EF1)'
  },
  fiscalZipCode: {
    required: true,
    pattern: /^\d{5}$/,
    message: 'Código postal debe tener 5 dígitos'
  },
  regimenFiscal: {
    required: true,
    message: 'Debe seleccionar un régimen fiscal'
  },
  usoCfdi: {
    required: true,
    message: 'Debe seleccionar un uso de CFDI'
  },
  cpf: {
    pattern: /^\d{3}\.\d{3}\.\d{3}-\d{2}$/,
    message: 'CPF debe tener formato válido (123.456.789-10)'
  },
  name: {
    minLength: 2,
    message: 'Nombre debe tener al menos 2 caracteres'
  },
  taxConfig: {
    required: true,
    validate: (value) => {
      const validOptions = ['collect', 'collect_with_exemptions', 'no_collect'];
      if (!validOptions.includes(value)) {
        return 'Debe seleccionar una opción de configuración fiscal válida';
      }
      return null;
    }
  }
};

// Función helper para formatear fechas en español
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Función helper para formatear moneda
export const formatCurrency = (amount, currency = 'MXN') => {
  const currencyMap = {
    MXN: { symbol: '$', locale: 'es-MX' },
    BRL: { symbol: 'R$', locale: 'pt-BR' },
    COP: { symbol: '$', locale: 'es-CO' },
    ARS: { symbol: '$', locale: 'es-AR' },
    CL: { symbol: '$', locale: 'es-CL' }
  };
  
  const config = currencyMap[currency] || currencyMap.MXN;
  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2
  }).format(amount);
};

// Función helper para obtener timeline de un cliente
export const getCustomerTimeline = (customerId) => {
  return mockTimeline[customerId] || [];
};

// Función helper para obtener el número de clientes fusionables pendientes
export const getFusionableCustomersCount = () => {
  return mockDuplicates.filter(dup => dup.status === 'pending').length;
};

export default {
  mockTimeline,
  mockSegments,
  mockPaymentMethods,
  mockDuplicates,
  mockAutoCustomers,
  mockDashboardMetrics,
  countriesConfig,
  validationRules,
  formatDate,
  formatCurrency,
  getCustomerTimeline,
  getFusionableCustomersCount
};
