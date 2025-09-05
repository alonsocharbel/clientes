// Templates predefinidos para segmentación específicos de LATAM
// Basado en casos de uso reales de la región

export const segmentCategories = [
  {
    id: 'ecommerce',
    name: 'E-commerce',
    description: 'Segmentos para tiendas en línea',
    icon: '🛒',
    color: '#3B82F6'
  },
  {
    id: 'b2b',
    name: 'B2B',
    description: 'Segmentos empresariales',
    icon: '🏢',
    color: '#8B5CF6'
  },
  {
    id: 'latam',
    name: 'LATAM Específicos',
    description: 'Casos únicos de Latinoamérica',
    icon: '🌎',
    color: '#10B981'
  },
  {
    id: 'retention',
    name: 'Retención',
    description: 'Recuperación de clientes',
    icon: '🔄',
    color: '#F59E0B'
  },
  {
    id: 'growth',
    name: 'Crecimiento',
    description: 'Expansión y upselling',
    icon: '📈',
    color: '#EF4444'
  }
];

export const segmentTemplates = [
  // E-COMMERCE TEMPLATES
  {
    id: 'abandoned-cart-24h',
    name: 'Carritos abandonados (24h)',
    description: 'Clientes que abandonaron carrito en últimas 24 horas',
    category: 'ecommerce',
    query: `FROM customers 
             WHERE abandoned_cart_date >= '1 day ago' 
             AND last_order_date IS NULL
             SHOW customer_name, email, abandoned_cart_value, location`,
    estimatedSize: '5-15%',
    useCase: 'Email de recuperación inmediata con cupón 10%',
    difficulty: 'easy',
    icon: '🛒',
    tags: ['email', 'recovery', 'urgente'],
    expectedResults: 'Recuperación 8-12% de carritos'
  },
  {
    id: 'repeat-buyers',
    name: 'Compradores recurrentes',
    description: 'Clientes con 3+ compras en últimos 6 meses',
    category: 'ecommerce',
    query: `FROM customers 
             WHERE orders_last_6_months >= 3
             SHOW customer_name, email, orders, amount_spent`,
    estimatedSize: '10-25%',
    useCase: 'Programa de lealtad, descuentos VIP exclusivos',
    difficulty: 'easy',
    icon: '⭐',
    tags: ['loyalty', 'vip', 'retention'],
    expectedResults: 'Incremento LTV 25-40%'
  },
  {
    id: 'seasonal-buyers-hot-sale',
    name: 'Compradores Hot Sale',
    description: 'Activos durante temporada Hot Sale México',
    category: 'ecommerce',
    query: `FROM customers 
             WHERE last_order_date BETWEEN 'may-20' AND 'may-31' 
             AND location.country = 'MX'
             SHOW customer_name, email, seasonal_orders`,
    estimatedSize: '8-20%',
    useCase: 'Ofertas anticipadas próximo Hot Sale, early access',
    difficulty: 'medium',
    icon: '🔥',
    tags: ['seasonal', 'mexico', 'hot-sale'],
    expectedResults: 'Preparación efectiva para próximo evento'
  },
  {
    id: 'high-value-browsers',
    name: 'Navegadores alto valor',
    description: 'Usuarios que ven productos caros sin comprar',
    category: 'ecommerce',
    query: `FROM customers 
             WHERE avg_viewed_product_price > 5000
             AND last_order_date IS NULL OR last_order_date < '30 days ago'`,
    estimatedSize: '3-8%',
    useCase: 'Ofertas personalizadas, financing options',
    difficulty: 'medium',
    icon: '👀',
    tags: ['high-intent', 'premium', 'financing'],
    expectedResults: 'Conversión 15-25% con oferta correcta'
  },

  // B2B TEMPLATES  
  {
    id: 'enterprise-leads',
    name: 'Leads empresariales',
    description: 'Empresas con RFC PM registradas sin compras',
    category: 'b2b',
    query: `FROM customers 
             WHERE fiscal.rfc LIKE '%[0-9]{3}[0-9]{2}[0-9]{2}[A-Z0-9]{3}' 
             AND fiscal.person_type = 'PM'
             AND number_of_orders = 0`,
    estimatedSize: '5-12%',
    useCase: 'Propuestas B2B, demo productos, facturación empresarial',
    difficulty: 'medium',
    icon: '🏢',
    tags: ['b2b', 'leads', 'empresas', 'mexico'],
    expectedResults: 'Pipeline B2B estructurado'
  },
  {
    id: 'trial-users-ending',
    name: 'Usuarios trial terminando',
    description: 'Trial que termina en próximos 7 días',
    category: 'b2b',
    query: `FROM customers 
             WHERE trial_end_date BETWEEN 'today' AND '7 days from now'
             AND subscription_status = 'trial'`,
    estimatedSize: '2-5%',
    useCase: 'Conversión a plan pagado, demos personalizadas',
    difficulty: 'easy',
    icon: '⏰',
    tags: ['trial', 'conversion', 'urgente'],
    expectedResults: 'Conversión trial-to-paid 35-50%'
  },
  {
    id: 'bulk-buyers',
    name: 'Compradores mayoreo',
    description: 'Pedidos grandes (10+ unidades) últimos 3 meses',
    category: 'b2b',
    query: `FROM customers 
             WHERE total_items_last_3_months >= 10
             AND avg_order_quantity >= 5`,
    estimatedSize: '3-8%',
    useCase: 'Precios mayoreo, catálogos B2B, crédito comercial',
    difficulty: 'medium',
    icon: '📦',
    tags: ['wholesale', 'bulk', 'b2b'],
    expectedResults: 'Formalización relaciones comerciales'
  },

  // LATAM ESPECÍFICOS
  {
    id: 'complete-fiscal-mx',
    name: 'Clientes fiscales completos MX',
    description: 'Mexicanos con datos fiscales SAT completos',
    category: 'latam',
    query: `FROM customers 
             WHERE location.country = 'MX' 
             AND fiscal.rfc IS NOT NULL
             AND fiscal.fiscal_regime IS NOT NULL
             AND fiscal.cfdi_use IS NOT NULL`,
    estimatedSize: '15-30%',
    useCase: 'Facturación inmediata, ofertas con factura incluida',
    difficulty: 'easy',
    icon: '🧾',
    tags: ['fiscal', 'mexico', 'sat', 'facturacion'],
    expectedResults: 'Mayor conversión por confianza fiscal'
  },
  {
    id: 'cash-preference-latam',
    name: 'Preferencia efectivo LATAM',
    description: 'Clientes que prefieren pagos en efectivo/OXXO',
    category: 'latam',
    query: `FROM customers 
             WHERE payment_methods CONTAINS 'cash' 
             OR payment_methods CONTAINS 'oxxo'
             AND location.country IN ('MX','CO','AR')`,
    estimatedSize: '25-45%',
    useCase: 'Promociones métodos efectivo, puntos de pago',
    difficulty: 'easy',
    icon: '💵',
    tags: ['cash', 'oxxo', 'efectivo', 'latam'],
    expectedResults: 'Mayor adopción métodos locales'
  },
  {
    id: 'cross-border-buyers',
    name: 'Compradores internacionales',
    description: 'Clientes que compran desde exterior',
    category: 'latam',
    query: `FROM customers 
             WHERE shipping_address.country != billing_address.country
             OR currency != default_currency`,
    estimatedSize: '3-8%',
    useCase: 'Ofertas envío internacional, soporte multimoneda',
    difficulty: 'medium',
    icon: '✈️',
    tags: ['international', 'shipping', 'multimoneda'],
    expectedResults: 'Expansión mercados internacionales'
  },
  {
    id: 'remittance-buyers',
    name: 'Compradores con remesas',
    description: 'Patrones de compra típicos de remesas familiares',
    category: 'latam', 
    query: `FROM customers
             WHERE (order_frequency = 'monthly' OR order_frequency = 'biweekly')
             AND avg_order_value BETWEEN 100 AND 800
             AND location.country IN ('MX','GT','SV','HN')`,
    estimatedSize: '8-15%',
    useCase: 'Productos familiares, envíos grupales, pagos programados',
    difficulty: 'medium',
    icon: '👨‍👩‍👧‍👦',
    tags: ['remesas', 'family', 'recurring'],
    expectedResults: 'Fidelización mercado remesas'
  },

  // RETENCIÓN TEMPLATES
  {
    id: 'churn-risk-90',
    name: 'Riesgo abandono (90 días)',
    description: 'Clientes sin actividad últimos 90 días',
    category: 'retention',
    query: `FROM customers 
             WHERE last_activity_date < '90 days ago'
             AND lifetime_value > 500`,
    estimatedSize: '12-20%',
    useCase: 'Campañas de reactivación, ofertas especiales',
    difficulty: 'easy',
    icon: '⚠️',
    tags: ['churn', 'reactivation', 'win-back'],
    expectedResults: 'Recuperación 15-25% clientes en riesgo'
  },
  {
    id: 'declining-spenders',
    name: 'Gastadores en declive',
    description: 'AOV descendente últimos 3 pedidos vs histórico',
    category: 'retention',
    query: `FROM customers
             WHERE avg_order_value_last_3 < (avg_order_value_historical * 0.7)
             AND orders_last_6_months >= 2`,
    estimatedSize: '8-15%',
    useCase: 'Análisis satisfacción, ofertas recuperación valor',
    difficulty: 'hard',
    icon: '📉',
    tags: ['declining', 'value', 'satisfaction'],
    expectedResults: 'Identificación problemas tempranos'
  },

  // CRECIMIENTO TEMPLATES  
  {
    id: 'upsell-ready',
    name: 'Listos para upsell',
    description: 'Compradores frecuentes de productos básicos',
    category: 'growth',
    query: `FROM customers
             WHERE orders_last_3_months >= 2
             AND avg_product_category = 'basic'
             AND satisfaction_score >= 4`,
    estimatedSize: '10-18%',
    useCase: 'Ofertas productos premium, bundles, upgrades',
    difficulty: 'medium',
    icon: '⬆️',
    tags: ['upsell', 'premium', 'growth'],
    expectedResults: 'Incremento AOV 30-60%'
  },
  {
    id: 'subscription-candidates',
    name: 'Candidatos suscripción',
    description: 'Compradores regulares de productos recurrentes',
    category: 'growth',
    query: `FROM customers
             WHERE purchase_frequency <= 45
             AND product_categories CONTAINS 'consumables'
             AND orders_last_6_months >= 3`,
    estimatedSize: '5-12%',
    useCase: 'Modelos suscripción, autoship, descuentos recurrencia',
    difficulty: 'hard',
    icon: '🔄',
    tags: ['subscription', 'recurring', 'ltv'],
    expectedResults: 'LTV incremento 200-400%'
  }
];

// Helper function para obtener templates por categoría
export const getTemplatesByCategory = (categoryId) => {
  return segmentTemplates.filter(template => template.category === categoryId);
};

// Helper function para obtener template por ID
export const getTemplateById = (templateId) => {
  return segmentTemplates.find(template => template.id === templateId);
};

// Helper function para buscar templates
export const searchTemplates = (searchTerm) => {
  const term = searchTerm.toLowerCase();
  return segmentTemplates.filter(template => 
    template.name.toLowerCase().includes(term) ||
    template.description.toLowerCase().includes(term) ||
    template.tags.some(tag => tag.toLowerCase().includes(term)) ||
    template.useCase.toLowerCase().includes(term)
  );
};

// Helper function para filtrar templates por dificultad
export const getTemplatesByDifficulty = (difficulty) => {
  return segmentTemplates.filter(template => template.difficulty === difficulty);
};

export default {
  segmentCategories,
  segmentTemplates,
  getTemplatesByCategory,
  getTemplateById,
  searchTemplates,
  getTemplatesByDifficulty
};