// Escenarios de testing UX para el dropdown
export const mockScenarios = [
  // Estados Generales
  {
    category: 'Estados Generales',
    scenarios: [
      {
        id: 'empty-state',
        name: 'Lista vacía (nueva tienda)',
        description: 'Primera vez, sin clientes',
        data: { 
          customers: [],
          showEmptyState: true
        }
      },
      {
        id: 'normal-list',
        name: 'Lista normal (10 clientes)',
        description: 'Vista típica con datos',
        data: { 
          customers: 'normal_10',
          showEmptyState: false
        }
      },
      {
        id: 'large-list',
        name: 'Lista grande (todos los clientes)',
        description: 'Tienda establecida',
        data: { 
          customers: 'all',
          showEmptyState: false
        }
      }
    ]
  },
  
  // Tipos de Cliente
  {
    category: 'Tipos de Cliente',
    scenarios: [
      {
        id: 'new-customer',
        name: 'Cliente nuevo (0 pedidos)',
        description: 'Recién registrado, sin historial',
        data: {
          customerProfile: 'cust_new',
          focusCustomer: {
            id: 'cust_new',
            name: 'Nuevo',
            lastName: 'Cliente Ejemplo',
            email: 'nuevo@ejemplo.com',
            phone: '+52 55 0000 0000',
            country: 'MX',
            orderCount: 0,
            totalSpent: 0,
            loyaltyLevel: 'bronze',
            loyaltyPoints: 0,
            storeCredit: 0,
            t1Score: 'medium',
            status: 'active',
            createdAt: new Date().toISOString(),
            tags: ['Nuevo'],
            notes: 'Cliente recién registrado sin pedidos.'
          }
        }
      },
      {
        id: 'frequent-customer',
        name: 'Cliente frecuente (María Elena)',
        description: 'Comprador habitual',
        data: {
          customerProfile: 'cust_001',
          focusCustomer: 'cust_001'
        }
      },
      {
        id: 'vip-customer',
        name: 'Cliente VIP (Sofía - nivel oro)',
        description: 'Alto valor, nivel máximo lealtad',
        data: {
          customerProfile: 'cust_007',
          focusCustomer: 'cust_007'
        }
      },
      {
        id: 'risky-customer',
        name: 'Cliente problemático (Roberto)',
        description: 'T1Score alto riesgo, contracargos',
        data: {
          customerProfile: 'cust_006',
          focusCustomer: 'cust_006'
        }
      },
      {
        id: 'b2b-customer',
        name: 'Cliente B2B (Carlos)',
        description: 'Persona moral, compras mayoristas',
        data: {
          customerProfile: 'cust_002',
          focusCustomer: 'cust_002'
        }
      }
    ]
  },
  
  // Store Credit States
  {
    category: 'Store Credit',
    scenarios: [
      {
        id: 'no-credit',
        name: 'Sin store credit',
        description: 'Cliente sin saldo',
        data: {
          storeCredit: 0,
          customerFilter: (customers) => 
            customers.filter(c => c.storeCredit === 0)
        }
      },
      {
        id: 'active-credit',
        name: 'Con saldo activo',
        description: 'Clientes que tienen crédito disponible',
        data: {
          storeCredit: 'active',
          customerFilter: (customers) => 
            customers.filter(c => c.storeCredit > 0)
        }
      },
      {
        id: 'high-credit',
        name: 'Alto saldo (Alejandro)',
        description: 'Cliente B2B con alto crédito',
        data: {
          focusCustomer: 'cust_010',
          customerProfile: 'cust_010'
        }
      }
    ]
  },
  
  // Loyalty Levels
  {
    category: 'Programa de Lealtad',
    scenarios: [
      {
        id: 'bronze-level',
        name: 'Clientes Bronce',
        description: 'Clientes con nivel básico',
        data: {
          loyaltyLevel: 'bronze',
          customerFilter: (customers) => 
            customers.filter(c => c.loyaltyLevel === 'bronze')
        }
      },
      {
        id: 'silver-level',
        name: 'Clientes Plata',
        description: 'Clientes con nivel intermedio',
        data: {
          loyaltyLevel: 'silver',
          customerFilter: (customers) => 
            customers.filter(c => c.loyaltyLevel === 'silver')
        }
      },
      {
        id: 'gold-level',
        name: 'Clientes Oro (VIP)',
        description: 'Clientes de más alto valor',
        data: {
          loyaltyLevel: 'gold',
          customerFilter: (customers) => 
            customers.filter(c => c.loyaltyLevel === 'gold')
        }
      }
    ]
  },
  
  // Forms & Modals
  {
    category: 'Formularios',
    scenarios: [
      {
        id: 'create-form-clean',
        name: 'Crear cliente (limpio)',
        description: 'Formulario vacío, botón deshabilitado',
        data: {
          page: 'customer-form',
          formState: 'clean',
          formMode: 'create'
        }
      },
      {
        id: 'create-form-errors',
        name: 'Crear cliente (con errores)',
        description: 'Validaciones fallidas visibles',
        data: {
          page: 'customer-form',
          formState: 'errors',
          formMode: 'create',
          formErrors: {
            email: 'Email es requerido',
            phone: 'Formato de teléfono inválido',
            rfc: 'RFC debe tener formato válido'
          }
        }
      },
      {
        id: 'edit-form-filled',
        name: 'Editar cliente existente',
        description: 'Formulario pre-llenado',
        data: {
          page: 'customer-form',
          formState: 'edit',
          formMode: 'edit',
          customerProfile: 'cust_001'
        }
      }
    ]
  },

  // Geografía LATAM
  {
    category: 'Geografía LATAM',
    scenarios: [
      {
        id: 'mexico-customers',
        name: 'Clientes México',
        description: 'Solo clientes mexicanos',
        data: {
          country: 'MX',
          customerFilter: (customers) => 
            customers.filter(c => c.country === 'MX')
        }
      },
      {
        id: 'brazil-customers',
        name: 'Clientes Brasil',
        description: 'Solo clientes brasileños',
        data: {
          country: 'BR',
          customerFilter: (customers) => 
            customers.filter(c => c.country === 'BR')
        }
      },
      {
        id: 'colombia-customers',
        name: 'Clientes Colombia',
        description: 'Solo clientes colombianos',
        data: {
          country: 'CO',
          customerFilter: (customers) => 
            customers.filter(c => c.country === 'CO')
        }
      },
      {
        id: 'multi-latam',
        name: 'Multi-país LATAM',
        description: 'Mezcla de todos los países',
        data: {
          country: 'ALL',
          customers: 'all'
        }
      }
    ]
  },

  // Risk Levels
  {
    category: 'Niveles de Riesgo',
    scenarios: [
      {
        id: 'low-risk',
        name: 'Bajo Riesgo',
        description: 'Clientes confiables',
        data: {
          riskLevel: 'low',
          customerFilter: (customers) => 
            customers.filter(c => c.riskLevel === 'low')
        }
      },
      {
        id: 'medium-risk',
        name: 'Riesgo Medio',
        description: 'Clientes con precaución',
        data: {
          riskLevel: 'medium',
          customerFilter: (customers) => 
            customers.filter(c => c.riskLevel === 'medium')
        }
      },
      {
        id: 'high-risk',
        name: 'Alto Riesgo',
        description: 'Clientes problemáticos',
        data: {
          riskLevel: 'high',
          customerFilter: (customers) => 
            customers.filter(c => c.riskLevel === 'high')
        }
      }
    ]
  },

  // Estados de Página
  {
    category: 'Navegación',
    scenarios: [
      {
        id: 'customer-detail',
        name: 'Detalle de Cliente',
        description: 'Vista completa de cliente',
        data: {
          page: 'customer-detail',
          customerProfile: 'cust_001'
        }
      },
      {
        id: 'segments-page',
        name: 'Página de Segmentos',
        description: 'Vista de segmentación',
        data: {
          page: 'segments'
        }
      },
      {
        id: 'duplicates-page',
        name: 'Duplicados Sugeridos',
        description: 'Vista de fusión de duplicados',
        data: {
          page: 'duplicates'
        }
      },
      {
        id: 'auto-customers',
        name: 'Clientes Automáticos',
        description: 'Vista de clientes automáticos',
        data: {
          page: 'auto-customers'
        }
      }
    ]
  }
];

// Función para obtener escenario por ID
export const getScenarioById = (id) => {
  for (const category of mockScenarios) {
    const scenario = category.scenarios.find(s => s.id === id);
    if (scenario) return scenario;
  }
  return null;
};

// Escenario por defecto
export const defaultScenario = {
  id: 'normal-list',
  name: 'Lista normal (10 clientes)',
  description: 'Vista típica con datos',
  data: { 
    customers: 'normal_10',
    showEmptyState: false
  }
};

export default mockScenarios;
