// Mock data de clientes realistas para LATAM
// Datos de simulación sin lógica de backend

// Función helper para asegurar que todos los clientes tengan updatedAt
const ensureUpdatedAt = (customers) => {
  return customers.map(customer => ({
    ...customer,
    updatedAt: customer.updatedAt || customer.lastActivity || customer.createdAt
  }));
};

export const mockCustomers = ensureUpdatedAt([
  {
    id: 1,
    name: 'María Elena',
    lastName: 'Rodríguez López',
    email: 'maria.rodriguez@gmail.com',
    phone: '+52 55 1234 5678',
    country: 'MX',
    fiscalData: {
      rfc: 'ROLM851203AB4',
      fiscalZipCode: '03100',
      regimenFiscal: '612',
      usoCfdi: 'G03',
      personType: 'PF',
      razonSocial: null,
      useSameAddress: true
    },
    taxConfig: 'collect', // Configuración fiscal
    addresses: [
      {
        id: 'addr_001',
        label: 'Casa',
        street: 'Av. Insurgentes Sur 1234',
        neighborhood: 'Del Valle',
        city: 'Ciudad de México',
        state: 'CDMX',
        zipCode: '03100',
        country: 'MX',
        isDefault: true
      }
    ],
    loyaltyLevel: 'silver',
    loyaltyPoints: 1250,
    storeCredit: 250.00,
    totalSpent: 15750.50,
    orderCount: 12,
    origin: 'T1POS', // T1 system donde se originó el cliente
    purchaseChannels: [
      { channel: 'T1POS', orders: 8 },
      { channel: 'Tienda en línea', orders: 4 }
    ], // Canales donde ha comprado
    lastOrderDate: '2024-11-15T10:30:00Z',
    t1Score: 'high',
    marketingSubscriptions: ['email', 'whatsapp'], // Array unificado
    createdAt: '2024-01-15T09:00:00Z',
    updatedAt: '2024-11-20T14:22:00Z',
    lastActivity: '2024-11-20T14:22:00Z',
    tags: ['VIP', 'Ciudad de México', 'Comprador Frecuente'],
    segments: ['vip', 'frequent'], // Segmentos asignados
    notes: 'Cliente muy satisfecha con el servicio. Prefiere entregas por la mañana.',
    preferredPaymentMethod: 'visa_1234',
    riskLevel: 'low',
    status: 'active'
  },
  {
    id: 2,
    name: 'Carlos Eduardo',
    lastName: 'Mendoza Herrera',
    email: 'carlos.mendoza@empresa.com.mx',
    phone: '+52 33 9876 5432',
    country: 'MX',
    fiscalData: {
      rfc: 'MEHC801015KL8',
      fiscalZipCode: '44100',
      regimenFiscal: '601',
      usoCfdi: 'G01',
      personType: 'PM',
      razonSocial: 'Distribuidora Mendoza SA de CV',
      useSameAddress: false,
      fiscalStreet: 'Av. López Mateos 1500',
      fiscalNeighborhood: 'Italiana',
      fiscalCity: 'Guadalajara',
      fiscalState: 'Jalisco'
    },
    taxConfig: 'collect_with_exemptions', // B2B con posibles exenciones
    addresses: [
      {
        id: 'addr_002',
        label: 'Oficina',
        street: 'Av. Vallarta 2045',
        neighborhood: 'Americana',
        city: 'Guadalajara',
        state: 'Jalisco',
        zipCode: '44100',
        country: 'MX',
        isDefault: true
      }
    ],
    loyaltyLevel: 'gold',
    loyaltyPoints: 3400,
    storeCredit: 0,
    totalSpent: 45200.00,
    orderCount: 28,
    origin: 'Tienda en línea', // T1 system donde se originó el cliente
    purchaseChannels: [
      { channel: 'Tienda en línea', orders: 15 },
      { channel: 'T1POS', orders: 10 },
      { channel: 'MercadoLibre', orders: 3 }
    ], // Canales donde ha comprado
    lastOrderDate: '2024-11-20T16:45:00Z',
    t1Score: 'high',
    marketingSubscriptions: ['email', 'sms'], // Array unificado
    createdAt: '2023-08-10T11:30:00Z',
    updatedAt: '2024-11-20T16:45:00Z',
    lastActivity: '2024-11-20T16:45:00Z',
    tags: ['B2B', 'Guadalajara', 'Mayorista', 'VIP'],
    segments: ['vip', 'corporate', 'frequent'], // Múltiples segmentos
    notes: 'Cliente empresarial con pedidos recurrentes mensuales.',
    preferredPaymentMethod: 'mastercard_5678',
    riskLevel: 'low',
    status: 'active'
  },
  {
    id: 3,
    name: 'Ana Patricia',
    lastName: 'Silva Santos',
    email: 'ana.silva@hotmail.com',
    phone: '+55 11 9876 5432',
    country: 'BR',
    fiscalData: {
      cpf: '123.456.789-10',
      cnpj: null,
      personType: 'PF',
      razonSocial: null
    },
    taxConfig: 'collect', // Cliente regular
    addresses: [
      {
        id: 'addr_003',
        label: 'Residência',
        street: 'Rua Augusta, 1500',
        neighborhood: 'Consolação',
        city: 'São Paulo',
        state: 'SP',
        zipCode: '01305-100',
        country: 'BR',
        isDefault: true
      }
    ],
    loyaltyLevel: 'bronze',
    loyaltyPoints: 450,
    storeCredit: 85.50,
    totalSpent: 3200.75,
    orderCount: 7,
    origin: 'MercadoLibre', // T1 system donde se originó el cliente
    purchaseChannels: [
      { channel: 'MercadoLibre', orders: 5 },
      { channel: 'Tienda en línea', orders: 2 }
    ], // Canales donde ha comprado
    lastOrderDate: '2024-11-10T09:20:00Z',
    t1Score: 'medium',
    marketingSubscriptions: ['email', 'whatsapp'],
    createdAt: '2024-06-20T14:15:00Z',
    lastActivity: '2024-11-18T10:30:00Z',
    tags: ['São Paulo', 'PIX'],
    segments: ['new', 'brazilian'],
    notes: 'Prefiere pagos via PIX. Cliente nueva con buen potencial.',
    preferredPaymentMethod: 'pix',
    riskLevel: 'low',
    status: 'active'
  },
  {
    id: 4,
    name: 'Juan Carlos',
    lastName: 'Ramírez Gómez',
    email: 'jcramirez@correo.co',
    phone: '+57 1 234 5678',
    country: 'CO',
    fiscalData: {
      nit: '12345678-9',
      cedula: '12345678',
      personType: 'PF',
      razonSocial: null
    },
    taxConfig: 'collect', // Cliente regular
    addresses: [
      {
        id: 'addr_004',
        label: 'Casa',
        street: 'Carrera 15 #85-32',
        neighborhood: 'Chapinero',
        city: 'Bogotá',
        state: 'Cundinamarca',
        zipCode: '110221',
        country: 'CO',
        isDefault: true
      }
    ],
    loyaltyLevel: 'bronze',
    loyaltyPoints: 180,
    storeCredit: 0,
    totalSpent: 1850.00,
    orderCount: 3,
    origin: 'T1envíos', // T1 system donde se originó el cliente
    purchaseChannels: [
      { channel: 'T1envíos', orders: 2 },
      { channel: 'Tienda en línea', orders: 1 }
    ], // Canales donde ha comprado
    lastOrderDate: '2024-10-15T11:00:00Z',
    t1Score: 'medium',
    marketingSubscriptions: ['whatsapp'],
    createdAt: '2024-08-05T16:45:00Z',
    lastActivity: '2024-11-01T09:15:00Z',
    tags: ['Bogotá', 'Nuevo'],
    segments: ['new', 'colombian'],
    notes: 'Cliente nuevo. Solo acepta comunicación por WhatsApp.',
    preferredPaymentMethod: 'efecty',
    riskLevel: 'medium',
    status: 'active'
  },
  {
    id: 5,
    name: 'Isabella',
    lastName: 'Fernández Castro',
    email: 'isabella.fernandez@yahoo.com',
    phone: '+52 81 8765 4321',
    country: 'MX',
    fiscalData: {
      rfc: 'FECI920815UV3',
      fiscalZipCode: '66450',
      regimenFiscal: '612',
      usoCfdi: 'G01',
      personType: 'PF',
      razonSocial: null,
      useSameAddress: true
    },
    taxConfig: 'collect', // Cliente regular
    addresses: [
      {
        id: 'addr_005',
        label: 'Casa',
        street: 'Av. Universidad 445',
        neighborhood: 'San Nicolás',
        city: 'Monterrey',
        state: 'Nuevo León',
        zipCode: '66450',
        country: 'MX',
        isDefault: true
      }
    ],
    loyaltyLevel: 'silver',
    loyaltyPoints: 2100,
    storeCredit: 150.00,
    totalSpent: 8950.25,
    orderCount: 15,
    origin: 'Tienda en línea', // T1 system donde se originó el cliente
    purchaseChannels: [
      { channel: 'Tienda en línea', orders: 12 },
      { channel: 'Amazon', orders: 2 },
      { channel: 'T1POS', orders: 1 }
    ], // Canales donde ha comprado
    lastOrderDate: '2024-11-18T13:20:00Z',
    t1Score: 'high',
    marketingSubscriptions: ['email', 'sms', 'whatsapp'], // Todas las suscripciones
    createdAt: '2024-03-12T10:00:00Z',
    lastActivity: '2024-11-19T08:45:00Z',
    tags: ['Monterrey', 'Activa'],
    segments: ['frequent', 'social-media'],
    notes: 'Muy activa en redes sociales. Le gusta compartir sus compras.',
    preferredPaymentMethod: 'american_express_9012',
    riskLevel: 'low',
    status: 'active'
  },
  {
    id: 6,
    name: 'Roberto',
    lastName: 'Alvarado Peña',
    email: 'roberto.alvarado@problemas.com',
    phone: '+52 55 5555 5555',
    country: 'MX',
    fiscalData: {
      rfc: 'ALPR850320XY9',
      fiscalZipCode: '06700',
      regimenFiscal: '612',
      usoCfdi: 'G03',
      personType: 'PF',
      razonSocial: null,
      useSameAddress: true
    },
    taxConfig: 'collect', // Cliente con problemas pero paga impuestos
    addresses: [
      {
        id: 'addr_006',
        label: 'Casa',
        street: 'Calle Falsa 123',
        neighborhood: 'Problemático',
        city: 'Ciudad de México',
        state: 'CDMX',
        zipCode: '06700',
        country: 'MX',
        isDefault: true
      }
    ],
    loyaltyLevel: 'bronze',
    loyaltyPoints: 0,
    storeCredit: 0,
    totalSpent: 2400.00,
    orderCount: 4, // Corregido: debe tener pedidos si tiene gasto
    origin: 'T1Pagos', // T1 system donde se originó el cliente
    purchaseChannels: [
      { channel: 'T1Pagos', orders: 2 },
      { channel: 'Tienda en línea', orders: 2 }
    ], // Canales donde ha comprado
    lastOrderDate: '2024-09-25T14:30:00Z',
    t1Score: 'high', // Alto riesgo
    marketingSubscriptions: [], // No suscrito
    createdAt: '2024-02-28T12:00:00Z',
    lastActivity: '2024-10-05T16:20:00Z',
    tags: ['Alto Riesgo', 'Contracargos', 'Revisar'],
    segments: ['at-risk', 'high-risk'],
    notes: 'IMPORTANTE: Ha tenido 2 contracargos. Revisar pedidos manualmente.',
    preferredPaymentMethod: 'visa_problema',
    riskLevel: 'high',
    status: 'restricted'
  },
  {
    id: 7,
    name: 'Sofía',
    lastName: 'Martínez Ruiz',
    email: 'sofia.martinez@startup.mx',
    phone: '+52 55 1111 2222',
    country: 'MX',
    fiscalData: {
      rfc: 'MARS950718AB1',
      fiscalZipCode: '06600',
      regimenFiscal: '612',
      usoCfdi: 'G01',
      personType: 'PF',
      razonSocial: null,
      useSameAddress: true
    },
    taxConfig: 'collect_with_exemptions', // Startup, posibles exenciones
    addresses: [
      {
        id: 'addr_007',
        label: 'Oficina',
        street: 'Av. Paseo de la Reforma 250',
        neighborhood: 'Juárez',
        city: 'Ciudad de México',
        state: 'CDMX',
        zipCode: '06600',
        country: 'MX',
        isDefault: true
      },
      {
        id: 'addr_007b',
        label: 'Casa',
        street: 'Calle Ámsterdam 15',
        neighborhood: 'Condesa',
        city: 'Ciudad de México',
        state: 'CDMX',
        zipCode: '06140',
        country: 'MX',
        isDefault: false
      }
    ],
    loyaltyLevel: 'gold',
    loyaltyPoints: 4500,
    storeCredit: 500.00,
    totalSpent: 25600.00,
    orderCount: 32,
    origin: 'Tienda en línea', // T1 system donde se originó el cliente
    purchaseChannels: [
      { channel: 'Tienda en línea', orders: 20 },
      { channel: 'Amazon', orders: 7 },
      { channel: 'Shein', orders: 3 },
      { channel: 'T1POS', orders: 2 }
    ], // Canales donde ha comprado
    lastOrderDate: '2024-11-21T07:15:00Z',
    t1Score: 'high',
    marketingSubscriptions: ['email', 'sms', 'whatsapp'],
    createdAt: '2023-11-10T13:30:00Z',
    lastActivity: '2024-11-21T07:15:00Z',
    tags: ['VIP', 'Tech', 'Startup', 'Early Adopter'],
    segments: ['vip', 'tech-savvy', 'frequent'],
    notes: 'Fundadora de startup tech. Excelente cliente, siempre prueba productos nuevos.',
    preferredPaymentMethod: 'visa_tech_1234',
    riskLevel: 'low',
    status: 'active'
  },
  {
    id: 8,
    name: 'Diego',
    lastName: 'Herrera López',
    email: 'diego.herrera@gmail.com',
    phone: '+56 2 2345 6789',
    country: 'CL',
    fiscalData: {
      rut: '12.345.678-9',
      razonSocial: null,
      personType: 'PF'
    },
    taxConfig: 'collect', // Cliente regular
    addresses: [
      {
        id: 'addr_008',
        label: 'Casa',
        street: 'Av. Providencia 1234',
        neighborhood: 'Providencia',
        city: 'Santiago',
        state: 'Región Metropolitana',
        zipCode: '7500000',
        country: 'CL',
        isDefault: true
      }
    ],
    loyaltyLevel: 'bronze',
    loyaltyPoints: 320,
    storeCredit: 0,
    totalSpent: 1200.00,
    orderCount: 4,
    origin: 'Walmart', // T1 system donde se originó el cliente
    purchaseChannels: [
      { channel: 'Walmart', orders: 3 },
      { channel: 'Tienda en línea', orders: 1 }
    ], // Canales donde ha comprado
    lastOrderDate: '2024-10-30T12:00:00Z',
    t1Score: 'medium',
    marketingSubscriptions: ['email'],
    createdAt: '2024-07-15T09:30:00Z',
    lastActivity: '2024-11-05T14:20:00Z',
    tags: ['Santiago', 'Chile'],
    segments: ['new', 'chilean'],
    notes: 'Cliente de Chile. Prefiere transferencias bancarias.',
    preferredPaymentMethod: 'transferencia_cl',
    riskLevel: 'medium',
    status: 'active'
  },
  {
    id: 9,
    name: 'Valeria',
    lastName: 'González Morales',
    email: 'vale.gonzalez@outlook.com',
    phone: '+54 11 4567 8901',
    country: 'AR',
    fiscalData: {
      cuit: '27-12345678-9',
      dni: '12345678',
      personType: 'PF',
      condicionIva: 'Consumidor Final'
    },
    taxConfig: 'collect', // Cliente regular
    addresses: [
      {
        id: 'addr_009',
        label: 'Departamento',
        street: 'Av. Corrientes 1234',
        neighborhood: 'San Nicolás',
        city: 'Buenos Aires',
        state: 'CABA',
        zipCode: 'C1043AAZ',
        country: 'AR',
        isDefault: true
      }
    ],
    loyaltyLevel: 'silver',
    loyaltyPoints: 1800,
    storeCredit: 200.00,
    totalSpent: 12300.00,
    orderCount: 19,
    origin: 'Tienda en línea', // T1 system donde se originó el cliente
    purchaseChannels: [
      { channel: 'Tienda en línea', orders: 15 },
      { channel: 'MercadoLibre', orders: 4 }
    ], // Canales donde ha comprado
    lastOrderDate: '2024-11-16T15:45:00Z',
    t1Score: 'high',
    marketingSubscriptions: ['email', 'sms', 'whatsapp'],
    createdAt: '2024-01-20T11:00:00Z',
    lastActivity: '2024-11-16T15:45:00Z',
    tags: ['Buenos Aires', 'Fidelizada'],
    segments: ['frequent', 'loyal', 'argentinian'],
    notes: 'Cliente muy fiel desde Buenos Aires. Siempre deja buenas reseñas.',
    preferredPaymentMethod: 'mastercard_ar_5678',
    riskLevel: 'low',
    status: 'active'
  },
  {
    id: 10,
    name: 'Alejandro',
    lastName: 'Torres Vásquez',
    email: 'alex.torres@negocio.com',
    phone: '+52 81 7777 8888',
    country: 'MX',
    fiscalData: {
      rfc: 'TOVA880503KM7',
      fiscalZipCode: '64700',
      regimenFiscal: '601',
      usoCfdi: 'G01',
      personType: 'PM',
      razonSocial: 'Comercializadora Torres SA de CV',
      useSameAddress: false,
      fiscalStreet: 'Blvd. Rogelio Cantú Segovia 1200',
      fiscalNeighborhood: 'Santa María',
      fiscalCity: 'Monterrey',
      fiscalState: 'Nuevo León'
    },
    taxConfig: 'no_collect', // Mayorista con exención permanente
    addresses: [
      {
        id: 'addr_010',
        label: 'Almacén Principal',
        street: 'Parque Industrial Norte, Lote 15',
        neighborhood: 'Industrial',
        city: 'Monterrey',
        state: 'Nuevo León',
        zipCode: '64700',
        country: 'MX',
        isDefault: true
      },
      {
        id: 'addr_010b',
        label: 'Sucursal',
        street: 'Av. Constitución 890',
        neighborhood: 'Centro',
        city: 'Monterrey',
        state: 'Nuevo León',
        zipCode: '64000',
        country: 'MX',
        isDefault: false
      }
    ],
    loyaltyLevel: 'gold',
    loyaltyPoints: 8200,
    storeCredit: 1500.00,
    totalSpent: 89300.00,
    orderCount: 45,
    origin: 'Sears', // T1 system donde se originó el cliente
    purchaseChannels: [
      { channel: 'Sears', orders: 25 },
      { channel: 'T1POS', orders: 15 },
      { channel: 'Tienda en línea', orders: 5 }
    ], // Canales donde ha comprado
    lastOrderDate: '2024-11-19T08:30:00Z',
    t1Score: 'high',
    marketingSubscriptions: ['email', 'whatsapp'],
    createdAt: '2023-05-15T10:45:00Z',
    lastActivity: '2024-11-19T08:30:00Z',
    tags: ['B2B', 'Mayorista', 'Monterrey', 'Top Cliente'],
    segments: ['vip', 'corporate', 'wholesale'],
    notes: 'Cliente mayorista top. Pedidos grandes y frecuentes. Muy confiable.',
    preferredPaymentMethod: 'transferencia_bancaria',
    riskLevel: 'low',
    status: 'active'
  }
]);

// Mock de segmentos disponibles
export const mockSegments = [
  {
    id: 'vip',
    name: 'VIP',
    description: 'Clientes de alto valor con gasto >$25,000',
    customerCount: 45,
    color: '#F7931E',
    icon: '⭐',
    criteria: 'totalSpent > 25000',
    automated: true
  },
  {
    id: 'new',
    name: 'Nuevos',
    description: 'Clientes registrados en últimos 30 días',
    customerCount: 128,
    color: '#39B54A',
    icon: '🆕',
    criteria: 'createdAt > 30_days_ago',
    automated: true
  },
  {
    id: 'frequent',
    name: 'Frecuentes',
    description: 'Clientes con 10+ pedidos',
    customerCount: 89,
    color: '#2980B9',
    icon: '🔄',
    criteria: 'orderCount >= 10',
    automated: true
  },
  {
    id: 'at-risk',
    name: 'En riesgo',
    description: 'Sin compras en últimos 90 días',
    customerCount: 34,
    color: '#E04C41',
    icon: '⚠️',
    criteria: 'lastOrderDate < 90_days_ago',
    automated: true
  },
  {
    id: 'corporate',
    name: 'Corporativo',
    description: 'Clientes empresariales B2B',
    customerCount: 23,
    color: '#6B7280',
    icon: '🏢',
    criteria: 'manual_assignment',
    automated: false
  },
  {
    id: 'tech-savvy',
    name: 'Tech Savvy',
    description: 'Clientes del sector tecnología',
    customerCount: 67,
    color: '#8B5CF6',
    icon: '💻',
    criteria: 'tags.includes("Tech")',
    automated: false
  }
];

// Función para obtener cliente por ID interno
export const getCustomerById = (id) => {
  return mockCustomers.find(customer => customer.id === id);
};

// Función para filtrar clientes
export const filterCustomers = (filters) => {
  return mockCustomers.filter(customer => {
    // Implementar lógica de filtros aquí
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      return (
        customer.id.toString().includes(searchTerm) ||
        customer.name.toLowerCase().includes(searchTerm) ||
        customer.lastName.toLowerCase().includes(searchTerm) ||
        customer.email.toLowerCase().includes(searchTerm) ||
        customer.phone.includes(searchTerm)
      );
    }
    return true;
  });
};

// Métricas calculadas
export const getCustomerMetrics = (customerId) => {
  const customer = getCustomerById(customerId);
  if (!customer) return null;
  
  const avgOrderValue = customer.totalSpent / customer.orderCount;
  const daysSinceLastOrder = Math.floor(
    (new Date() - new Date(customer.lastOrderDate)) / (1000 * 60 * 60 * 24)
  );
  
  return {
    ltv: customer.totalSpent,
    aov: avgOrderValue,
    frequency: customer.orderCount,
    daysSinceLastOrder,
    riskLevel: customer.riskLevel,
    loyaltyTier: customer.loyaltyLevel
  };
};

export default mockCustomers;