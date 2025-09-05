// Datos mock para clientes duplicados - Casos realistas de fusión
export const mockDuplicateCases = [
  {
    id: 'dup_002',
    confidence: 88,
    detectionMethod: 'name_address_match',
    status: 'pending',
    primaryCustomer: {
      id: 103,
      name: 'Carlos Eduardo',
      lastName: 'Mendoza Herrera',
      email: 'carlos.mendoza@empresa.com.mx',
      phone: '+52 33 9876 5432',
      createdAt: '2023-08-10T11:30:00Z',
      totalSpent: 45200.00,
      orderCount: 28,
      loyaltyPoints: 3400,
      storeCredit: 0,
      addresses: [
        {
          street: 'Av. Vallarta 2045',
          neighborhood: 'Americana',
          city: 'Guadalajara',
          state: 'Jalisco',
          zipCode: '44100'
        }
      ],
      tags: ['B2B', 'Guadalajara', 'Mayorista', 'VIP'],
      origin: 'Tienda en línea',
      lastOrderDate: '2024-11-20T16:45:00Z'
    },
    duplicateCustomer: {
      id: 104,
      name: 'Carlos E.',
      lastName: 'Mendoza',
      email: 'c.mendoza@distribuidora.mx',
      phone: '+52 33 8765 4321',
      createdAt: '2024-02-15T09:15:00Z',
      totalSpent: 8950.00,
      orderCount: 5,
      loyaltyPoints: 450,
      storeCredit: 100.00,
      addresses: [
        {
          street: 'Vallarta 2045',
          neighborhood: 'Americana',
          city: 'Guadalajara',
          state: 'Jalisco',
          zipCode: '44100'
        }
      ],
      tags: ['B2B', 'Guadalajara'],
      origin: 'T1POS',
      lastOrderDate: '2024-09-30T11:20:00Z'
    },
    matchingFields: ['name', 'address', 'business_context'],
    suggestedAction: 'merge',
    notes: 'Mismo nombre y dirección, emails corporativos diferentes. Posible cuenta personal vs empresarial.',
    createdAt: '2024-11-05T14:20:00Z'
  },
  {
    id: 'dup_001',
    confidence: 95,
    detectionMethod: 'email_phone_match',
    status: 'pending',
    primaryCustomer: {
      id: 101,
      name: 'María Elena',
      lastName: 'Rodríguez López',
      email: 'maria.rodriguez@gmail.com',
      phone: '+52 55 1234 5678',
      createdAt: '2024-01-15T09:00:00Z',
      totalSpent: 15750.50,
      orderCount: 12,
      loyaltyPoints: 1250,
      storeCredit: 250.00,
      addresses: [
        {
          street: 'Av. Insurgentes Sur 1234',
          neighborhood: 'Del Valle',
          city: 'Ciudad de México',
          state: 'CDMX',
          zipCode: '03100'
        }
      ],
      tags: ['VIP', 'Ciudad de México', 'Comprador Frecuente'],
      origin: 'T1POS',
      lastOrderDate: '2024-11-15T10:30:00Z'
    },
    duplicateCustomer: {
      id: 102,
      name: 'María',
      lastName: 'Rodriguez',
      email: 'maria.rodriguez@gmail.com',
      phone: '+52 55 1234 5678',
      createdAt: '2024-08-20T14:30:00Z',
      totalSpent: 2300.00,
      orderCount: 3,
      loyaltyPoints: 150,
      storeCredit: 0,
      addresses: [
        {
          street: 'Insurgentes Sur 1234',
          neighborhood: 'Del Valle',
          city: 'CDMX',
          state: 'CDMX',
          zipCode: '03100'
        }
      ],
      tags: ['Ciudad de México'],
      origin: 'Tienda en línea',
      lastOrderDate: '2024-10-05T16:20:00Z'
    },
    matchingFields: ['email', 'phone', 'address'],
    suggestedAction: 'merge',
    notes: 'Mismo email y teléfono, direcciones similares. Probable cliente creado dos veces.',
    createdAt: '2024-11-01T10:00:00Z'
  },
  {
    id: 'dup_003',
    confidence: 75,
    detectionMethod: 'phone_address_similarity',
    status: 'pending',
    primaryCustomer: {
      id: 105,
      name: 'Ana Patricia',
      lastName: 'Silva Santos',
      email: 'ana.silva@hotmail.com',
      phone: '+55 11 9876 5432',
      createdAt: '2024-06-20T14:15:00Z',
      totalSpent: 3200.75,
      orderCount: 7,
      loyaltyPoints: 450,
      storeCredit: 85.50,
      addresses: [
        {
          street: 'Rua Augusta, 1500',
          neighborhood: 'Consolação',
          city: 'São Paulo',
          state: 'SP',
          zipCode: '01305-100'
        }
      ],
      tags: ['São Paulo', 'PIX'],
      origin: 'MercadoLibre',
      lastOrderDate: '2024-11-10T09:20:00Z'
    },
    duplicateCustomer: {
      id: 106,
      name: 'Ana P.',
      lastName: 'Silva',
      email: 'anasilva.sp@gmail.com',
      phone: '+55 11 9876 5432',
      createdAt: '2024-09-10T16:45:00Z',
      totalSpent: 750.00,
      orderCount: 2,
      loyaltyPoints: 75,
      storeCredit: 0,
      addresses: [
        {
          street: 'R. Augusta 1500',
          neighborhood: 'Consolação',
          city: 'São Paulo',
          state: 'São Paulo',
          zipCode: '01305-100'
        }
      ],
      tags: ['São Paulo'],
      origin: 'Tienda en línea',
      lastOrderDate: '2024-10-22T12:30:00Z'
    },
    matchingFields: ['phone', 'name_similarity', 'address_similarity'],
    suggestedAction: 'merge',
    notes: 'Mismo teléfono y dirección similar. Nombres abreviados coinciden.',
    createdAt: '2024-11-08T11:30:00Z'
  },
  {
    id: 'dup_004',
    confidence: 82,
    detectionMethod: 'email_domain_name_match',
    status: 'pending',
    primaryCustomer: {
      id: 107,
      name: 'Isabella',
      lastName: 'Fernández Castro',
      email: 'isabella.fernandez@yahoo.com',
      phone: '+52 81 8765 4321',
      createdAt: '2024-03-12T10:00:00Z',
      totalSpent: 8950.25,
      orderCount: 15,
      loyaltyPoints: 2100,
      storeCredit: 150.00,
      addresses: [
        {
          street: 'Av. Universidad 445',
          neighborhood: 'San Nicolás',
          city: 'Monterrey',
          state: 'Nuevo León',
          zipCode: '66450'
        }
      ],
      tags: ['Monterrey', 'Activa'],
      origin: 'Tienda en línea',
      lastOrderDate: '2024-11-18T13:20:00Z'
    },
    duplicateCustomer: {
      id: 108,
      name: 'Isabella',
      lastName: 'Fernandez',
      email: 'isa.fernandez@yahoo.com',
      phone: '+52 81 7654 3210',
      createdAt: '2024-07-22T15:20:00Z',
      totalSpent: 1200.00,
      orderCount: 3,
      loyaltyPoints: 120,
      storeCredit: 0,
      addresses: [
        {
          street: 'Universidad 445',
          neighborhood: 'San Nicolás',
          city: 'Monterrey',
          state: 'Nuevo León',
          zipCode: '66450'
        }
      ],
      tags: ['Monterrey'],
      origin: 'T1POS',
      lastOrderDate: '2024-09-15T10:45:00Z'
    },
    matchingFields: ['name', 'email_domain', 'address'],
    suggestedAction: 'merge',
    notes: 'Mismo nombre, emails similares con mismo dominio, misma dirección.',
    createdAt: '2024-11-12T09:15:00Z'
  },
  {
    id: 'dup_005',
    confidence: 65,
    detectionMethod: 'name_phone_similarity',
    status: 'pending',
    primaryCustomer: {
      id: 109,
      name: 'Diego',
      lastName: 'Herrera López',
      email: 'diego.herrera@gmail.com',
      phone: '+56 2 2345 6789',
      createdAt: '2024-07-15T09:30:00Z',
      totalSpent: 1200.00,
      orderCount: 4,
      loyaltyPoints: 320,
      storeCredit: 0,
      addresses: [
        {
          street: 'Av. Providencia 1234',
          neighborhood: 'Providencia',
          city: 'Santiago',
          state: 'Región Metropolitana',
          zipCode: '7500000'
        }
      ],
      tags: ['Santiago', 'Chile'],
      origin: 'Walmart',
      lastOrderDate: '2024-10-30T12:00:00Z'
    },
    duplicateCustomer: {
      id: 110,
      name: 'Diego A.',
      lastName: 'Herrera',
      email: 'dherrera.chile@outlook.com',
      phone: '+56 2 3456 7890',
      createdAt: '2024-10-05T11:20:00Z',
      totalSpent: 450.00,
      orderCount: 1,
      loyaltyPoints: 45,
      storeCredit: 0,
      addresses: [
        {
          street: 'Providencia 1200',
          neighborhood: 'Providencia',
          city: 'Santiago',
          state: 'RM',
          zipCode: '7500000'
        }
      ],
      tags: ['Santiago', 'Chile'],
      origin: 'Tienda en línea',
      lastOrderDate: '2024-10-05T11:20:00Z'
    },
    matchingFields: ['name_similarity', 'location', 'phone_prefix'],
    suggestedAction: 'review',
    notes: 'Nombres similares, misma ciudad, teléfonos con prefijos similares. Requiere revisión manual.',
    createdAt: '2024-11-15T13:45:00Z'
  },
  {
    id: 'dup_006',
    confidence: 91,
    detectionMethod: 'exact_name_email_match',
    status: 'pending',
    primaryCustomer: {
      id: 111,
      name: 'Sofía',
      lastName: 'Martínez Ruiz',
      email: 'sofia.martinez@startup.mx',
      phone: '+52 55 1111 2222',
      createdAt: '2023-11-10T13:30:00Z',
      totalSpent: 25600.00,
      orderCount: 32,
      loyaltyPoints: 4500,
      storeCredit: 500.00,
      addresses: [
        {
          street: 'Av. Paseo de la Reforma 250',
          neighborhood: 'Juárez',
          city: 'Ciudad de México',
          state: 'CDMX',
          zipCode: '06600'
        }
      ],
      tags: ['VIP', 'Tech', 'Startup', 'Early Adopter'],
      origin: 'Tienda en línea',
      lastOrderDate: '2024-11-21T07:15:00Z'
    },
    duplicateCustomer: {
      id: 112,
      name: 'Sofía',
      lastName: 'Martínez Ruiz',
      email: 'sofia.martinez@startup.mx',
      phone: '+52 55 3333 4444',
      createdAt: '2024-08-15T10:45:00Z',
      totalSpent: 890.00,
      orderCount: 2,
      loyaltyPoints: 89,
      storeCredit: 0,
      addresses: [
        {
          street: 'Calle Ámsterdam 15',
          neighborhood: 'Condesa',
          city: 'Ciudad de México',
          state: 'CDMX',
          zipCode: '06140'
        }
      ],
      tags: ['Tech', 'CDMX'],
      origin: 'Amazon',
      lastOrderDate: '2024-10-12T14:30:00Z'
    },
    matchingFields: ['name', 'email', 'business_domain'],
    suggestedAction: 'merge',
    notes: 'Nombre y email exactamente iguales. Teléfonos diferentes, direcciones en CDMX. Alta probabilidad de duplicado.',
    createdAt: '2024-11-18T16:20:00Z'
  }
];

// Estados de casos de duplicados
export const duplicateStatuses = {
  pending: 'Pendiente',
  merged: 'Fusionado',
  dismissed: 'Descartado',
  review: 'En revisión'
};

// Métodos de detección
export const detectionMethods = {
  email_phone_match: 'Email y Teléfono',
  name_address_match: 'Nombre y Dirección',
  phone_address_similarity: 'Teléfono y Dirección Similar',
  email_domain_name_match: 'Email, Dominio y Nombre',
  name_phone_similarity: 'Nombre y Teléfono Similar',
  exact_name_email_match: 'Nombre y Email Exactos'
};

// Función para obtener estadísticas de duplicados
export const getDuplicateStats = () => {
  const total = mockDuplicateCases.length;
  const pending = mockDuplicateCases.filter(c => c.status === 'pending').length;
  const highConfidence = mockDuplicateCases.filter(c => c.confidence >= 80).length;
  const merged = mockDuplicateCases.filter(c => c.status === 'merged').length;
  
  return {
    total,
    pending,
    highConfidence,
    merged,
    dismissed: mockDuplicateCases.filter(c => c.status === 'dismissed').length
  };
};

// Función para simular fusión de clientes
export const mergeDuplicateCase = (caseId, mergeData) => {
  const caseIndex = mockDuplicateCases.findIndex(c => c.id === caseId);
  if (caseIndex !== -1) {
    mockDuplicateCases[caseIndex].status = 'merged';
    mockDuplicateCases[caseIndex].mergedAt = new Date().toISOString();
    mockDuplicateCases[caseIndex].mergeData = mergeData;
    return true;
  }
  return false;
};

// Función para descartar caso
export const dismissDuplicateCase = (caseId, reason) => {
  const caseIndex = mockDuplicateCases.findIndex(c => c.id === caseId);
  if (caseIndex !== -1) {
    mockDuplicateCases[caseIndex].status = 'dismissed';
    mockDuplicateCases[caseIndex].dismissedAt = new Date().toISOString();
    mockDuplicateCases[caseIndex].dismissReason = reason;
    return true;
  }
  return false;
};

export default mockDuplicateCases;