// Datos mock para clusters de clientes fusionables N-a-1 v4.1
// Sistema de ANCLAS con detección automática

// Configuración de tipos de anclas
export const anchorTypes = {
  // ANCLAS DURAS (100% confianza)
  email: { name: 'Email exacto', type: 'hard', icon: '📧', confidence: 100 },
  phone: { name: 'Teléfono E.164', type: 'hard', icon: '📱', confidence: 100 },
  tax_id: { name: 'RFC/CPF/RUT exacto', type: 'hard', icon: '🆔', confidence: 100 },
  t1pagos_fingerprint: { name: 'T1Pagos Device ID', type: 'hard', icon: '💳', confidence: 100 },
  pos_loyalty: { name: 'ID Lealtad POS', type: 'hard', icon: '🏪', confidence: 100 },
  bank_account: { name: 'Cuenta bancaria', type: 'hard', icon: '🏦', confidence: 100 },

  // ANCLAS BLANDAS (85-95% confianza)
  address_hash: { name: 'Hash dirección', type: 'soft', icon: '🏠', confidence: 89 },
  name_normalized: { name: 'Nombre normalizado', type: 'soft', icon: '👤', confidence: 87 },
  device_fingerprint: { name: 'Browser fingerprint', type: 'soft', icon: '🖥️', confidence: 92 },
  ip_history: { name: 'Historial IP común', type: 'soft', icon: '🌐', confidence: 85 },
  purchase_pattern: { name: 'Patrón de compra', type: 'soft', icon: '📊', confidence: 88 },
  social_login: { name: 'Login social vinculado', type: 'soft', icon: '🔗', confidence: 94 }
};

// Clusters mock con casos N-a-1 realistas
export const mockClusters = [
  // Cluster de 3 perfiles - Alto valor B2B con bloqueos
  {
    id: 1001,
    profiles: [
      {
        id: 10234,
        name: 'Roberto Jiménez García',
        email: 'rjimenez@distribuidoramonterrey.com.mx',
        phone: '+52-81-8888-1111',
        country: 'MX',
        ltv: 125000,
        orders: 45,
        hasSubscription: true, // BLOQUEO
        hasB2B: true, // BLOQUEO
        hasVault: false,
        hasStoreCredit: false,
        taxId: 'JIGR8406158H7',
        createdAt: '2023-05-12T10:30:00Z'
      },
      {
        id: 10456,
        name: 'Roberto Jiménez',
        email: 'roberto.jimenez.personal@gmail.com',
        phone: '+52-81-8888-1111', // ANCLA: mismo teléfono
        country: 'MX',
        ltv: 15000,
        orders: 8,
        hasSubscription: false,
        hasB2B: false,
        hasVault: true, // BLOQUEO
        hasStoreCredit: false,
        taxId: 'JIGR8406158H7', // ANCLA: mismo RFC
        createdAt: '2024-01-20T14:15:00Z'
      },
      {
        id: 10789,
        name: 'R. Jiménez García',
        email: 'roberto.jg@outlook.com',
        phone: '+52-81-7777-2222',
        country: 'MX',
        ltv: 8500,
        orders: 4,
        hasSubscription: false,
        hasB2B: false,
        hasVault: false,
        hasStoreCredit: true, // BLOQUEO
        taxId: 'JIGR8406158H7', // ANCLA: mismo RFC
        createdAt: '2024-06-10T09:20:00Z'
      }
    ],
    anchors: [
      {
        type: 'tax_id',
        config: anchorTypes.tax_id,
        profiles: [10234, 10456, 10789],
        confidence: 100,
        data: { taxId: 'JIGR8406158H7' }
      },
      {
        type: 'phone',
        config: anchorTypes.phone,
        profiles: [10234, 10456],
        confidence: 100,
        data: { phone: '+52-81-8888-1111' }
      },
      {
        type: 'name_normalized',
        config: anchorTypes.name_normalized,
        profiles: [10234, 10456, 10789],
        confidence: 94,
        data: { normalizedName: 'roberto_jimenez_garcia' }
      }
    ],
    score: 98,
    combinedLTV: 148500,
    canonicalProfile: { id: 10234 }, // Más antiguo
    status: 'blocked', // Múltiples bloqueos
    blockingIssues: ['subscription', 'b2b', 'vault', 'store_credit'],
    createdAt: '2024-11-01T12:30:00Z'
  },

  // Cluster de 2 perfiles - Caso simple sin bloqueos
  {
    id: 1002,
    profiles: [
      {
        id: 10078,
        name: 'Ana Silva Martínez',
        email: 'ana.silva@gmail.com',
        phone: '+55-11-9876-5432',
        country: 'BR',
        ltv: 12100,
        orders: 9,
        hasSubscription: false,
        hasB2B: false,
        hasVault: false,
        hasStoreCredit: false,
        taxId: '12345678901',
        createdAt: '2024-02-15T11:00:00Z'
      },
      {
        id: 10134,
        name: 'Ana Silva',
        email: 'ana.silva@gmail.com', // ANCLA: mismo email
        phone: '+55-11-9876-5432', // ANCLA: mismo teléfono
        country: 'BR',
        ltv: 8900,
        orders: 5,
        hasSubscription: false,
        hasB2B: false,
        hasVault: false,
        hasStoreCredit: false,
        taxId: '12345678901', // ANCLA: mismo CPF
        createdAt: '2024-08-22T16:45:00Z'
      }
    ],
    anchors: [
      {
        type: 'email',
        config: anchorTypes.email,
        profiles: [10078, 10134],
        confidence: 100,
        data: { email: 'ana.silva@gmail.com' }
      },
      {
        type: 'phone',
        config: anchorTypes.phone,
        profiles: [10078, 10134],
        confidence: 100,
        data: { phone: '+55-11-9876-5432' }
      },
      {
        type: 'tax_id',
        config: anchorTypes.tax_id,
        profiles: [10078, 10134],
        confidence: 100,
        data: { taxId: '12345678901' }
      }
    ],
    score: 100,
    combinedLTV: 21000,
    canonicalProfile: { id: 10078 },
    status: 'fusionable', // Sin bloqueos, listo para fusionar
    blockingIssues: [],
    createdAt: '2024-11-02T09:20:00Z'
  },

  // Cluster de 4 perfiles - Caso complejo con múltiples anclas
  {
    id: 1003,
    profiles: [
      {
        id: 10567,
        name: 'Carlos Mendoza Herrera',
        email: 'carlos@empresa.com.mx',
        phone: '+52-55-1111-2222',
        country: 'MX',
        ltv: 35000,
        orders: 22,
        hasSubscription: false,
        hasB2B: true, // BLOQUEO
        hasVault: false,
        hasStoreCredit: false,
        taxId: 'MEHC8507204M1',
        createdAt: '2023-11-15T08:30:00Z'
      },
      {
        id: 10601,
        name: 'Carlos Mendoza',
        email: 'carlos.mendoza.personal@gmail.com',
        phone: '+52-55-1111-2222', // ANCLA: mismo teléfono
        country: 'MX',
        ltv: 8500,
        orders: 5,
        hasSubscription: false,
        hasB2B: false,
        hasVault: false,
        hasStoreCredit: false,
        taxId: 'MEHC8507204M1', // ANCLA: mismo RFC
        createdAt: '2024-03-08T12:15:00Z'
      },
      {
        id: 10699,
        name: 'C. Mendoza',
        email: 'cmendoza@distribuidora.mx',
        phone: '+52-55-3333-4444',
        country: 'MX',
        ltv: 18200,
        orders: 12,
        hasSubscription: false,
        hasB2B: false,
        hasVault: false,
        hasStoreCredit: false,
        taxId: 'MEHC8507204M1', // ANCLA: mismo RFC
        createdAt: '2024-07-20T14:30:00Z'
      },
      {
        id: 10745,
        name: 'Carlos M. Herrera',
        email: 'carlos.mh@startup.mx',
        phone: '+52-55-5555-6666',
        country: 'MX',
        ltv: 4200,
        orders: 3,
        hasSubscription: false,
        hasB2B: false,
        hasVault: false,
        hasStoreCredit: false,
        taxId: 'MEHC8507204M1', // ANCLA: mismo RFC
        createdAt: '2024-09-12T10:45:00Z'
      }
    ],
    anchors: [
      {
        type: 'tax_id',
        config: anchorTypes.tax_id,
        profiles: [10567, 10601, 10699, 10745],
        confidence: 100,
        data: { taxId: 'MEHC8507204M1' }
      },
      {
        type: 'phone',
        config: anchorTypes.phone,
        profiles: [10567, 10601],
        confidence: 100,
        data: { phone: '+52-55-1111-2222' }
      },
      {
        type: 'name_normalized',
        config: anchorTypes.name_normalized,
        profiles: [10567, 10601, 10699, 10745],
        confidence: 89,
        data: { normalizedName: 'carlos_mendoza_herrera' }
      },
      {
        type: 'device_fingerprint',
        config: anchorTypes.device_fingerprint,
        profiles: [10567, 10699],
        confidence: 92,
        data: { fingerprint: 'fp_mx_cdmx_chrome_win10_1920x1080' }
      }
    ],
    score: 95,
    combinedLTV: 65900,
    canonicalProfile: { id: 10567 },
    status: 'blocked',
    blockingIssues: ['b2b'],
    createdAt: '2024-11-03T15:45:00Z'
  },

  // Cluster de 3 perfiles - VIP con Store Credit
  {
    id: 1004,
    profiles: [
      {
        id: 10892,
        name: 'María Elena Rodríguez',
        email: 'maria.rodriguez@vip.com',
        phone: '+57-1-234-5678',
        country: 'CO',
        ltv: 45000,
        orders: 32,
        hasSubscription: false,
        hasB2B: false,
        hasVault: false,
        hasStoreCredit: true, // BLOQUEO
        taxId: '52123456789',
        createdAt: '2023-08-20T13:20:00Z'
      },
      {
        id: 10934,
        name: 'María E. Rodríguez',
        email: 'mrodriguez.corp@empresa.co',
        phone: '+57-1-234-5678', // ANCLA: mismo teléfono
        country: 'CO',
        ltv: 22000,
        orders: 15,
        hasSubscription: false,
        hasB2B: false,
        hasVault: false,
        hasStoreCredit: false,
        taxId: '52123456789', // ANCLA: mismo NIT
        createdAt: '2024-01-10T09:30:00Z'
      },
      {
        id: 10987,
        name: 'M. Rodríguez',
        email: 'maria.rod@gmail.com',
        phone: '+57-1-876-5432',
        country: 'CO',
        ltv: 6800,
        orders: 4,
        hasSubscription: false,
        hasB2B: false,
        hasVault: false,
        hasStoreCredit: false,
        taxId: '52123456789', // ANCLA: mismo NIT
        createdAt: '2024-05-15T16:10:00Z'
      }
    ],
    anchors: [
      {
        type: 'tax_id',
        config: anchorTypes.tax_id,
        profiles: [10892, 10934, 10987],
        confidence: 100,
        data: { taxId: '52123456789' }
      },
      {
        type: 'phone',
        config: anchorTypes.phone,
        profiles: [10892, 10934],
        confidence: 100,
        data: { phone: '+57-1-234-5678' }
      },
      {
        type: 'name_normalized',
        config: anchorTypes.name_normalized,
        profiles: [10892, 10934, 10987],
        confidence: 91,
        data: { normalizedName: 'maria_elena_rodriguez' }
      }
    ],
    score: 96,
    combinedLTV: 73800,
    canonicalProfile: { id: 10892 },
    status: 'blocked',
    blockingIssues: ['store_credit'],
    createdAt: '2024-11-04T11:15:00Z'
  },

  // Cluster de 2 perfiles - T1Pagos fingerprint
  {
    id: 1005,
    profiles: [
      {
        id: 11123,
        name: 'Diego Herrera Silva',
        email: 'diego.herrera@tech.cl',
        phone: '+56-2-3456-7890',
        country: 'CL',
        ltv: 18500,
        orders: 14,
        hasSubscription: false,
        hasB2B: false,
        hasVault: false,
        hasStoreCredit: false,
        taxId: '12.345.678-9',
        createdAt: '2024-04-12T14:25:00Z'
      },
      {
        id: 11156,
        name: 'Diego H. Silva',
        email: 'dherrera.startup@gmail.com',
        phone: '+56-2-8765-4321',
        country: 'CL',
        ltv: 9200,
        orders: 6,
        hasSubscription: false,
        hasB2B: false,
        hasVault: false,
        hasStoreCredit: false,
        taxId: '12.345.678-9', // ANCLA: mismo RUT
        createdAt: '2024-09-05T11:40:00Z'
      }
    ],
    anchors: [
      {
        type: 'tax_id',
        config: anchorTypes.tax_id,
        profiles: [11123, 11156],
        confidence: 100,
        data: { taxId: '12.345.678-9' }
      },
      {
        type: 't1pagos_fingerprint',
        config: anchorTypes.t1pagos_fingerprint,
        profiles: [11123, 11156],
        confidence: 100,
        data: { fingerprint: 't1pay_cl_santiago_device_abc123' }
      },
      {
        type: 'name_normalized',
        config: anchorTypes.name_normalized,
        profiles: [11123, 11156],
        confidence: 93,
        data: { normalizedName: 'diego_herrera_silva' }
      }
    ],
    score: 98,
    combinedLTV: 27700,
    canonicalProfile: { id: 11123 },
    status: 'fusionable',
    blockingIssues: [],
    createdAt: '2024-11-05T08:50:00Z'
  },

  // Cluster de 3 perfiles - POS Loyalty match
  {
    id: 1006,
    profiles: [
      {
        id: 11234,
        name: 'Isabella Fernández Castro',
        email: 'isa.fernandez@universidad.edu.pe',
        phone: '+51-1-234-5678',
        country: 'PE',
        ltv: 8900,
        orders: 12,
        hasSubscription: false,
        hasB2B: false,
        hasVault: false,
        hasStoreCredit: false,
        taxId: '12345678',
        createdAt: '2024-06-18T13:30:00Z'
      },
      {
        id: 11267,
        name: 'Isabella Fernández',
        email: 'isabella.fc@gmail.com',
        phone: '+51-1-234-5678', // ANCLA: mismo teléfono
        country: 'PE',
        ltv: 5400,
        orders: 7,
        hasSubscription: false,
        hasB2B: false,
        hasVault: false,
        hasStoreCredit: false,
        taxId: '12345678', // ANCLA: mismo DNI
        createdAt: '2024-08-25T10:15:00Z'
      },
      {
        id: 11298,
        name: 'Isa Fernández',
        email: 'isafernandez.lima@outlook.com',
        phone: '+51-1-876-5432',
        country: 'PE',
        ltv: 3200,
        orders: 4,
        hasSubscription: false,
        hasB2B: false,
        hasVault: false,
        hasStoreCredit: false,
        taxId: '12345678', // ANCLA: mismo DNI
        createdAt: '2024-10-08T15:45:00Z'
      }
    ],
    anchors: [
      {
        type: 'tax_id',
        config: anchorTypes.tax_id,
        profiles: [11234, 11267, 11298],
        confidence: 100,
        data: { taxId: '12345678' }
      },
      {
        type: 'phone',
        config: anchorTypes.phone,
        profiles: [11234, 11267],
        confidence: 100,
        data: { phone: '+51-1-234-5678' }
      },
      {
        type: 'pos_loyalty',
        config: anchorTypes.pos_loyalty,
        profiles: [11234, 11267, 11298],
        confidence: 100,
        data: { loyaltyId: 'POS_PE_LIMA_VIP_789456' }
      }
    ],
    score: 99,
    combinedLTV: 17500,
    canonicalProfile: { id: 11234 },
    status: 'fusionable',
    blockingIssues: [],
    createdAt: '2024-11-06T12:20:00Z'
  }
];

// Analytics mock para clusters
export const mockClusterAnalytics = {
  summary: {
    totalClusters: 47,
    fusionableClusters: 12,
    blockedClusters: 8,
    totalProfiles: 116,
    averageClusterSize: 2.3,
    clustersOf3Plus: '18%',
    totalLTVRecoverable: 485000,
    avgResolutionTime: '4.2 días'
  },
  
  byAnchorType: {
    email: { clusters: 23, percentage: 49, avgConfidence: 98 },
    phone: { clusters: 18, percentage: 38, avgConfidence: 96 },
    tax_id: { clusters: 15, percentage: 32, avgConfidence: 100 },
    address_hash: { clusters: 8, percentage: 17, avgConfidence: 89 },
    t1pagos_fingerprint: { clusters: 12, percentage: 26, avgConfidence: 94 },
    pos_loyalty: { clusters: 5, percentage: 11, avgConfidence: 100 }
  },
  
  resolutionTime: {
    average: '4.2 days',
    median: '2.1 days',
    fastest: '15 minutes',
    slowest: '12 days'
  },
  
  blockingReasons: {
    store_credit: 8,
    subscription: 5,
    b2b: 3,
    vault: 4,
    tax_conflict: 2
  },

  recentActivity: [
    {
      id: 'activity_001',
      type: 'cluster_merged',
      clusterId: 1002,
      profileCount: 2,
      ltv: 21000,
      timestamp: '2024-11-22T14:30:00Z',
      user: 'admin@empresa.com'
    },
    {
      id: 'activity_002', 
      type: 'cluster_blocked',
      clusterId: 1001,
      reason: 'multiple_issues',
      timestamp: '2024-11-22T11:15:00Z',
      user: 'sistema'
    }
  ]
};

// Estados posibles de clusters
export const clusterStatuses = {
  fusionable: 'Fusionable',
  blocked: 'Bloqueado',
  merged: 'Fusionado',
  dismissed: 'Descartado',
  pending_review: 'Revisión Pendiente'
};

// Razones de bloqueo
export const blockingReasons = {
  store_credit: {
    name: 'Store Credit',
    description: 'Clientes con crédito en tienda',
    icon: '💳',
    severity: 'high'
  },
  subscription: {
    name: 'Suscripciones',
    description: 'Clientes con suscripciones activas',
    icon: '🔄',
    severity: 'high'
  },
  b2b: {
    name: 'Cuenta B2B',
    description: 'Clientes con configuración empresarial',
    icon: '🏢',
    severity: 'medium'
  },
  vault: {
    name: 'Tarjetas Guardadas',
    description: 'Clientes con tarjetas en vault',
    icon: '🔒',
    severity: 'medium'
  },
  tax_conflict: {
    name: 'Conflicto Fiscal',
    description: 'Datos fiscales incompatibles',
    icon: '⚠️',
    severity: 'high'
  }
};

// Funciones helper
export const getClusterStats = () => {
  try {
    if (!mockClusters || !Array.isArray(mockClusters)) {
      return {
        total: 0,
        fusionable: 0,
        blocked: 0,
        highValue: 0,
        merged: 0
      };
    }

    const total = mockClusters.length;
    const fusionable = mockClusters.filter(c => c && c.status === 'fusionable').length;
    const blocked = mockClusters.filter(c => c && c.status === 'blocked').length;
    const highValue = mockClusters.filter(c => c && c.combinedLTV && c.combinedLTV > 50000).length;
    
    return {
      total,
      fusionable,
      blocked,
      highValue,
      merged: mockClusters.filter(c => c && c.status === 'merged').length
    };
  } catch (err) {
    console.error('Error calculating cluster stats:', err);
    return {
      total: 0,
      fusionable: 0,
      blocked: 0,
      highValue: 0,
      merged: 0
    };
  }
};

export const getClusterById = (id) => {
  try {
    if (!mockClusters || !Array.isArray(mockClusters)) {
      return null;
    }
    return mockClusters.find(cluster => cluster && cluster.id === id) || null;
  } catch (err) {
    console.error('Error getting cluster by id:', err);
    return null;
  }
};

export const getProfilesByCluster = (clusterId) => {
  try {
    const cluster = getClusterById(clusterId);
    return cluster && cluster.profiles ? cluster.profiles : [];
  } catch (err) {
    console.error('Error getting profiles by cluster:', err);
    return [];
  }
};

export const getAnchorsByCluster = (clusterId) => {
  try {
    const cluster = getClusterById(clusterId);
    return cluster && cluster.anchors ? cluster.anchors : [];
  } catch (err) {
    console.error('Error getting anchors by cluster:', err);
    return [];
  }
};

export default mockClusters;
