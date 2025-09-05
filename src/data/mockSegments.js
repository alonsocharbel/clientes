// Datos mock completos para segmentos/agrupaciones - Basado en screenshots y documentación

export const mockSegments = [
  {
    id: 1,
    name: "eBay",
    description: "Clientes provenientes de marketplace eBay",
    customerCount: 0,
    percentage: 0,
    createdAt: "2025-06-19",
    createdBy: {
      name: "Marketplace Connect",
      avatar: "MC",
      type: "system"
    },
    type: "automatic",
    query: "FROM customers WHERE source = 'ebay' SHOW customer_name, email, location, orders, amount_spent, id ORDER BY created_at DESC",
    queryDescription: "Customers who originated from eBay marketplace",
    status: "active",
    color: "#E3431E",
    lastUpdated: "2025-06-19T08:00:00Z",
    automationLevel: "real_time"
  },
  {
    id: 2,
    name: "Amazon", 
    description: "Clientes provenientes de marketplace Amazon",
    customerCount: 0,
    percentage: 0,
    createdAt: "2025-06-19",
    createdBy: {
      name: "Marketplace Connect",
      avatar: "MC",
      type: "system"
    },
    type: "automatic",
    query: "FROM customers WHERE source = 'amazon' SHOW customer_name, email, location, orders, amount_spent, id ORDER BY created_at DESC",
    queryDescription: "Customers who originated from Amazon marketplace",
    status: "active",
    color: "#FF9900",
    lastUpdated: "2025-06-19T08:00:00Z",
    automationLevel: "real_time"
  },
  {
    id: 3,
    name: "Clientes que compraron al menos una vez",
    description: "Todos los clientes con al menos un pedido completado",
    customerCount: 8,
    percentage: 67,
    createdAt: "2025-06-18",
    createdBy: {
      name: "Shopify",
      avatar: "S",
      type: "system"
    },
    type: "automatic",
    query: "FROM customers SHOW customer_name, note, email_subscription_status, location, orders, amount_spent, id WHERE number_of_orders >= 1 ORDER BY updated_at",
    queryDescription: "Customers who have placed at least 1 order.",
    status: "active",
    color: "#95BF47",
    lastUpdated: "2025-06-18T14:30:00Z",
    automationLevel: "real_time"
  },
  {
    id: 4,
    name: "Suscriptores de correo electrónico",
    description: "Clientes suscritos al marketing por email",
    customerCount: 4,
    percentage: 33,
    createdAt: "2025-06-18",
    createdBy: {
      name: "Shopify",
      avatar: "S", 
      type: "system"
    },
    type: "automatic",
    query: "FROM customers WHERE email_subscription_status = 'subscribed' SHOW customer_name, email, location, orders, amount_spent, id ORDER BY subscription_date DESC",
    queryDescription: "Customers subscribed to email marketing",
    status: "active",
    color: "#2E7BCF",
    lastUpdated: "2025-06-18T12:00:00Z",
    automationLevel: "daily"
  },
  {
    id: 5,
    name: "Pedidos abandonados en los últimos 30 días",
    description: "Clientes con carritos abandonados recientes",
    customerCount: 0,
    percentage: 0,
    createdAt: "2025-06-18",
    createdBy: {
      name: "Shopify",
      avatar: "S",
      type: "system"
    },
    type: "automatic",
    query: "FROM customers WHERE abandoned_cart_date >= '30 days ago' AND last_order_date IS NULL SHOW customer_name, email, abandoned_cart_value, cart_date ORDER BY abandoned_cart_date DESC",
    queryDescription: "Customers with abandoned carts in the last 30 days",
    status: "active",
    color: "#F39C12",
    lastUpdated: "2025-06-18T10:15:00Z",
    automationLevel: "real_time"
  },
  {
    id: 6,
    name: "Clientes que han comprado más de una vez",
    description: "Clientes recurrentes con múltiples compras",
    customerCount: 4,
    percentage: 33,
    createdAt: "2025-06-18",
    createdBy: {
      name: "Shopify",
      avatar: "S",
      type: "system"
    },
    type: "automatic",
    query: "FROM customers WHERE number_of_orders > 1 SHOW customer_name, email, location, orders, amount_spent, id ORDER BY last_order_date DESC",
    queryDescription: "Customers who have made repeat purchases",
    status: "active",
    color: "#8E44AD",
    lastUpdated: "2025-06-18T16:45:00Z",
    automationLevel: "real_time"
  },
  {
    id: 7,
    name: "Clientes que no han comprado",
    description: "Clientes registrados sin pedidos",
    customerCount: 4,
    percentage: 33,
    createdAt: "2025-06-18",
    createdBy: {
      name: "Shopify",
      avatar: "S",
      type: "system"
    },
    type: "automatic",
    query: "FROM customers WHERE number_of_orders = 0 SHOW customer_name, email, location, registration_date ORDER BY created_at DESC",
    queryDescription: "Registered customers who have not made any purchases",
    status: "active",
    color: "#E74C3C",
    lastUpdated: "2025-06-18T11:30:00Z",
    automationLevel: "daily"
  }
];

// Clientes de ejemplo para segmentos (basado en screenshots)
export const mockSegmentCustomers = {
  3: [ // Clientes que compraron al menos una vez
    {
      id: 'cust_001',
      customer_name: 'Iñaki Sanchez',
      email_subscription_status: 'no_subscription',
      location: 'dfghijop, México',
      orders: 1,
      amount_spent: '$0.00',
      identification: '8233039659233'
    },
    {
      id: 'cust_002', 
      customer_name: 'Mariana Avila',
      email_subscription_status: 'no_subscription',
      location: 'Ciudad de México CMX, México',
      orders: 3,
      amount_spent: '$0.00',
      identification: '8222487347425'
    },
    {
      id: 'cust_003',
      customer_name: 'Samir Charbel', 
      email_subscription_status: 'subscribed',
      location: 'Cuauhtémoc CMX, México',
      orders: 9,
      amount_spent: '$8365.92',
      identification: '8184669131745'
    },
    {
      id: 'cust_004',
      customer_name: 'Carolina López',
      email_subscription_status: 'subscribed',
      location: 'Guadalajara JAL, México',
      orders: 2,
      amount_spent: '$1250.00',
      identification: '8156789234567'
    },
    {
      id: 'cust_005',
      customer_name: 'Roberto Martinez',
      email_subscription_status: 'no_subscription', 
      location: 'Monterrey NL, México',
      orders: 5,
      amount_spent: '$3750.50',
      identification: '8198765432109'
    },
    {
      id: 'cust_006',
      customer_name: 'Ana Patricia Silva',
      email_subscription_status: 'subscribed',
      location: 'Puebla PUE, México',
      orders: 1,
      amount_spent: '$850.00',
      identification: '8176543210987'
    },
    {
      id: 'cust_007',
      customer_name: 'Diego Fernández',
      email_subscription_status: 'no_subscription',
      location: 'Tijuana BC, México', 
      orders: 4,
      amount_spent: '$2100.75',
      identification: '8165432109876'
    },
    {
      id: 'cust_008',
      customer_name: 'Lucía Morales',
      email_subscription_status: 'subscribed',
      location: 'Mérida YUC, México',
      orders: 6,
      amount_spent: '$4200.25',
      identification: '8154321098765'
    }
  ],
  4: [ // Suscriptores de correo electrónico
    {
      id: 'cust_003',
      customer_name: 'Samir Charbel',
      email_subscription_status: 'subscribed', 
      location: 'Cuauhtémoc CMX, México',
      orders: 9,
      amount_spent: '$8365.92',
      identification: '8184669131745'
    },
    {
      id: 'cust_004',
      customer_name: 'Carolina López',
      email_subscription_status: 'subscribed',
      location: 'Guadalajara JAL, México',
      orders: 2,
      amount_spent: '$1250.00',
      identification: '8156789234567'
    },
    {
      id: 'cust_006',
      customer_name: 'Ana Patricia Silva',
      email_subscription_status: 'subscribed',
      location: 'Puebla PUE, México',
      orders: 1,
      amount_spent: '$850.00',
      identification: '8176543210987'
    },
    {
      id: 'cust_008',
      customer_name: 'Lucía Morales',
      email_subscription_status: 'subscribed',
      location: 'Mérida YUC, México',
      orders: 6,
      amount_spent: '$4200.25',
      identification: '8154321098765'
    }
  ],
  6: [ // Clientes que han comprado más de una vez
    {
      id: 'cust_002',
      customer_name: 'Mariana Avila',
      email_subscription_status: 'no_subscription',
      location: 'Ciudad de México CMX, México',
      orders: 3,
      amount_spent: '$0.00',
      identification: '8222487347425'
    },
    {
      id: 'cust_003',
      customer_name: 'Samir Charbel',
      email_subscription_status: 'subscribed',
      location: 'Cuauhtémoc CMX, México',
      orders: 9,
      amount_spent: '$8365.92',
      identification: '8184669131745'
    },
    {
      id: 'cust_004',
      customer_name: 'Carolina López',
      email_subscription_status: 'subscribed',
      location: 'Guadalajara JAL, México',
      orders: 2,
      amount_spent: '$1250.00',
      identification: '8156789234567'
    },
    {
      id: 'cust_005',
      customer_name: 'Roberto Martinez',
      email_subscription_status: 'no_subscription',
      location: 'Monterrey NL, México',
      orders: 5,
      amount_spent: '$3750.50',
      identification: '8198765432109'
    }
  ],
  7: [ // Clientes que no han comprado
    {
      id: 'cust_009',
      customer_name: 'Patricia Jiménez',
      email_subscription_status: 'subscribed',
      location: 'Querétaro QRO, México',
      orders: 0,
      amount_spent: '$0.00',
      identification: '8143210987654'
    },
    {
      id: 'cust_010',
      customer_name: 'Miguel Herrera',
      email_subscription_status: 'no_subscription',
      location: 'León GTO, México', 
      orders: 0,
      amount_spent: '$0.00',
      identification: '8132109876543'
    },
    {
      id: 'cust_011',
      customer_name: 'Sandra Vásquez',
      email_subscription_status: 'no_subscription',
      location: 'Toluca MEX, México',
      orders: 0,
      amount_spent: '$0.00',
      identification: '8121098765432'
    },
    {
      id: 'cust_012',
      customer_name: 'Alberto Castillo',
      email_subscription_status: 'subscribed',
      location: 'Chihuahua CHH, México',
      orders: 0,
      amount_spent: '$0.00',
      identification: '8110987654321'
    }
  ]
};

// Función helper para obtener clientes de un segmento
export const getSegmentCustomers = (segmentId) => {
  return mockSegmentCustomers[segmentId] || [];
};

// Función helper para calcular estadísticas de segmento
export const calculateSegmentStats = (segmentId) => {
  const customers = getSegmentCustomers(segmentId);
  const totalCustomers = 12; // Total mock customers
  
  return {
    customerCount: customers.length,
    percentage: Math.round((customers.length / totalCustomers) * 100),
    totalRevenue: customers.reduce((sum, customer) => {
      const amount = parseFloat(customer.amount_spent.replace('$', '').replace(',', ''));
      return sum + amount;
    }, 0),
    avgOrderValue: customers.length > 0 ? customers.reduce((sum, customer) => {
      const amount = parseFloat(customer.amount_spent.replace('$', '').replace(',', ''));
      return sum + (amount / Math.max(customer.orders, 1));
    }, 0) / customers.length : 0
  };
};

export default {
  mockSegments,
  mockSegmentCustomers,
  getSegmentCustomers,
  calculateSegmentStats
};