// Parser y evaluador T1QL - Query Language para T1 Clientes
// Basado en ShopifyQL pero optimizado para LATAM

import { mockCustomers } from '../data/mockCustomers';

// Función principal para evaluar consultas T1QL
export const evaluateT1QL = (query, customersData = mockCustomers) => {
  try {
    const parsedQuery = parseT1QL(query);
    return filterCustomers(customersData, parsedQuery);
  } catch (error) {
    console.error('Error evaluating T1QL:', error);
    return [];
  }
};

// Parser básico de T1QL
export const parseT1QL = (query) => {
  const normalized = query.trim();
  
  // Extraer partes principales de la consulta
  const fromMatch = normalized.match(/FROM\s+(\w+)/i);
  const whereMatch = normalized.match(/WHERE\s+(.+?)(?:\s+SHOW|\s+ORDER\s+BY|$)/is);
  const showMatch = normalized.match(/SHOW\s+(.+?)(?:\s+WHERE|\s+ORDER\s+BY|$)/is);
  const orderMatch = normalized.match(/ORDER\s+BY\s+(.+?)$/is);

  const parsedQuery = {
    from: fromMatch ? fromMatch[1].toLowerCase() : 'customers',
    where: whereMatch ? whereMatch[1].trim() : '',
    show: showMatch ? showMatch[1].split(',').map(field => field.trim()) : ['*'],
    orderBy: orderMatch ? orderMatch[1].trim() : 'created_at DESC'
  };

  return parsedQuery;
};

// Filtrar clientes basado en criterios WHERE
export const filterCustomers = (customers, parsedQuery) => {
  if (!parsedQuery.where) return customers;

  return customers.filter(customer => {
    return evaluateWhereClause(customer, parsedQuery.where);
  });
};

// Evaluar cláusula WHERE contra un cliente
export const evaluateWhereClause = (customer, whereClause) => {
  // Limpiar y normalizar la cláusula
  const clause = whereClause.toLowerCase().trim();
  
  // Manejar operadores lógicos básicos
  if (clause.includes(' and ')) {
    const conditions = clause.split(' and ');
    return conditions.every(condition => evaluateSingleCondition(customer, condition.trim()));
  }
  
  if (clause.includes(' or ')) {
    const conditions = clause.split(' or ');
    return conditions.some(condition => evaluateSingleCondition(customer, condition.trim()));
  }
  
  return evaluateSingleCondition(customer, clause);
};

// Evaluar una condición individual
export const evaluateSingleCondition = (customer, condition) => {
  // Patrones de condiciones comunes
  
  // number_of_orders >= 1
  if (condition.includes('number_of_orders >= 1')) {
    return customer.orders && customer.orders.length >= 1;
  }
  
  // number_of_orders > 1
  if (condition.includes('number_of_orders > 1')) {
    return customer.orders && customer.orders.length > 1;
  }
  
  // number_of_orders = 0
  if (condition.includes('number_of_orders = 0')) {
    return !customer.orders || customer.orders.length === 0;
  }
  
  // email_subscription_status = 'subscribed'
  if (condition.includes("email_subscription_status = 'subscribed'") || 
      condition.includes('email_subscription = true')) {
    return customer.emailMarketing?.subscription === 'subscribed';
  }
  
  // source/marketplace conditions
  if (condition.includes("source = 'ebay'") || condition.includes("marketplace = 'ebay'")) {
    return customer.source === 'ebay';
  }
  
  if (condition.includes("source = 'amazon'") || condition.includes("marketplace = 'amazon'")) {
    return customer.source === 'amazon';
  }
  
  // abandoned_cart_date conditions
  if (condition.includes("abandoned_cart_date >= '30 days ago'")) {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return customer.abandonedCartDate && new Date(customer.abandonedCartDate) >= thirtyDaysAgo;
  }
  
  // last_order_date conditions
  if (condition.includes('last_order_date is null')) {
    return !customer.lastOrderDate;
  }
  
  // Fiscal conditions (LATAM specific)
  if (condition.includes("location.country = 'mx'")) {
    return customer.address?.country === 'MX';
  }
  
  if (condition.includes('fiscal.rfc is not null')) {
    return customer.fiscal?.rfc && customer.fiscal.rfc.trim() !== '';
  }
  
  if (condition.includes('fiscal.person_type = \'pm\'')) {
    return customer.fiscal?.personType === 'PM';
  }
  
  // Payment method conditions
  if (condition.includes("payment_methods contains 'cash'")) {
    return customer.preferredPaymentMethods?.includes('cash');
  }
  
  if (condition.includes("payment_methods contains 'oxxo'")) {
    return customer.preferredPaymentMethods?.includes('oxxo');
  }
  
  // Total spent conditions
  if (condition.includes('amount_spent >')) {
    const match = condition.match(/amount_spent > (\d+)/);
    if (match) {
      const threshold = parseInt(match[1]);
      const totalSpent = customer.orders ? customer.orders.reduce((sum, order) => sum + order.total, 0) : 0;
      return totalSpent > threshold;
    }
  }
  
  // Location conditions
  if (condition.includes("location contains")) {
    const match = condition.match(/location contains ['"](.+?)['"]/) || 
                  condition.match(/location contains (\w+)/);
    if (match) {
      const searchTerm = match[1].toLowerCase();
      const location = `${customer.address?.city || ''} ${customer.address?.state || ''} ${customer.address?.country || ''}`.toLowerCase();
      return location.includes(searchTerm);
    }
  }
  
  // Default: return true for unrecognized conditions (para no romper el demo)
  console.warn('Unrecognized T1QL condition:', condition);
  return true;
};

// Validador de sintaxis T1QL
export const validateT1QL = (query) => {
  const errors = [];
  
  if (!query || !query.trim()) {
    errors.push({ 
      message: 'La consulta no puede estar vacía',
      line: 1,
      severity: 'error'
    });
    return { isValid: false, errors };
  }
  
  const normalized = query.toLowerCase().trim();
  
  // Verificar estructura básica
  if (!normalized.includes('from customers')) {
    errors.push({
      message: 'La consulta debe incluir "FROM customers"',
      line: 1,
      severity: 'error'
    });
  }
  
  // Verificar palabras clave válidas
  const validKeywords = ['from', 'where', 'show', 'order', 'by', 'and', 'or', 'not', 'in', 'like', 'between'];
  const words = normalized.split(/\s+/);
  const invalidKeywords = words.filter(word => 
    word.match(/^[a-z_]+$/) && 
    !validKeywords.includes(word) && 
    !word.match(/^(customers|customer_name|email|location|orders|amount_spent|id|number_of_orders|email_subscription_status|source|marketplace|fiscal|rfc|person_type|payment_methods|abandoned_cart_date|last_order_date)$/)
  );
  
  if (invalidKeywords.length > 0) {
    errors.push({
      message: `Palabras clave no reconocidas: ${invalidKeywords.join(', ')}`,
      line: 1,
      severity: 'warning'
    });
  }
  
  // Verificar paréntesis balanceados
  const openParens = (query.match(/\(/g) || []).length;
  const closeParens = (query.match(/\)/g) || []).length;
  if (openParens !== closeParens) {
    errors.push({
      message: 'Paréntesis desbalanceados en la consulta',
      line: 1,
      severity: 'error'
    });
  }
  
  // Verificar comillas balanceadas
  const singleQuotes = (query.match(/'/g) || []).length;
  const doubleQuotes = (query.match(/"/g) || []).length;
  if (singleQuotes % 2 !== 0 || doubleQuotes % 2 !== 0) {
    errors.push({
      message: 'Comillas desbalanceadas en la consulta',
      line: 1,
      severity: 'error'
    });
  }
  
  return {
    isValid: errors.filter(e => e.severity === 'error').length === 0,
    errors
  };
};

// Formateador de consultas T1QL
export const formatT1QL = (query) => {
  if (!query) return '';
  
  return query
    .replace(/\bFROM\b/gi, 'FROM')
    .replace(/\bWHERE\b/gi, 'WHERE')
    .replace(/\bSHOW\b/gi, 'SHOW')
    .replace(/\bORDER BY\b/gi, 'ORDER BY')
    .replace(/\bAND\b/gi, 'AND')
    .replace(/\bOR\b/gi, 'OR')
    .replace(/\bNOT\b/gi, 'NOT')
    .replace(/\bLIKE\b/gi, 'LIKE')
    .replace(/\bIN\b/gi, 'IN')
    .replace(/\bBETWEEN\b/gi, 'BETWEEN')
    .replace(/\bIS NULL\b/gi, 'IS NULL')
    .replace(/\bIS NOT NULL\b/gi, 'IS NOT NULL')
    .replace(/\bCONTAINS\b/gi, 'CONTAINS')
    .trim();
};

// Generar descripción amigable de consulta
export const getQueryDescription = (query) => {
  const normalized = query.toLowerCase();
  
  if (normalized.includes('number_of_orders >= 1')) {
    return 'Clientes que han realizado al menos una compra';
  }
  
  if (normalized.includes('number_of_orders > 1')) {
    return 'Clientes que han comprado más de una vez';
  }
  
  if (normalized.includes('number_of_orders = 0')) {
    return 'Clientes registrados que no han comprado';
  }
  
  if (normalized.includes('email_subscription')) {
    return 'Clientes suscritos al marketing por email';
  }
  
  if (normalized.includes('ebay')) {
    return 'Clientes provenientes del marketplace eBay';
  }
  
  if (normalized.includes('amazon')) {
    return 'Clientes provenientes del marketplace Amazon';
  }
  
  if (normalized.includes('abandoned_cart')) {
    return 'Clientes con carritos de compra abandonados';
  }
  
  if (normalized.includes('fiscal.rfc')) {
    return 'Clientes con información fiscal completa';
  }
  
  if (normalized.includes('payment_methods') && normalized.includes('cash')) {
    return 'Clientes que prefieren pagos en efectivo';
  }
  
  return 'Segmento personalizado basado en criterios específicos';
};

// Estimar tamaño de segmento
export const estimateSegmentSize = (query, totalCustomers = mockCustomers.length) => {
  try {
    const results = evaluateT1QL(query);
    const count = results.length;
    const percentage = Math.round((count / totalCustomers) * 100);
    
    return {
      count,
      percentage,
      description: `~${count} clientes (${percentage}% del total)`
    };
  } catch (error) {
    return {
      count: 0,
      percentage: 0,
      description: 'Error al estimar tamaño'
    };
  }
};

// Auto-completar sugerencias para T1QL
export const getT1QLSuggestions = (partialQuery, cursorPosition) => {
  const beforeCursor = partialQuery.substring(0, cursorPosition).toLowerCase();
  const suggestions = [];
  
  // Sugerencias de campos
  if (beforeCursor.includes('show ') || beforeCursor.includes('where ')) {
    suggestions.push(
      { text: 'customer_name', type: 'field', description: 'Nombre del cliente' },
      { text: 'email', type: 'field', description: 'Email del cliente' },
      { text: 'location', type: 'field', description: 'Ubicación del cliente' },
      { text: 'orders', type: 'field', description: 'Número de pedidos' },
      { text: 'amount_spent', type: 'field', description: 'Monto total gastado' },
      { text: 'number_of_orders', type: 'field', description: 'Contador de pedidos' },
      { text: 'email_subscription_status', type: 'field', description: 'Estado de suscripción' },
      { text: 'fiscal.rfc', type: 'field', description: 'RFC fiscal' },
      { text: 'fiscal.person_type', type: 'field', description: 'Tipo de persona fiscal' }
    );
  }
  
  // Sugerencias de operadores
  if (beforeCursor.match(/\w+\s*$/)) {
    suggestions.push(
      { text: '>=', type: 'operator', description: 'Mayor o igual que' },
      { text: '>', type: 'operator', description: 'Mayor que' },
      { text: '=', type: 'operator', description: 'Igual a' },
      { text: '<', type: 'operator', description: 'Menor que' },
      { text: 'CONTAINS', type: 'operator', description: 'Contiene' },
      { text: 'LIKE', type: 'operator', description: 'Similar a' },
      { text: 'IS NULL', type: 'operator', description: 'Es nulo' },
      { text: 'IS NOT NULL', type: 'operator', description: 'No es nulo' }
    );
  }
  
  return suggestions;
};

export default {
  evaluateT1QL,
  parseT1QL,
  filterCustomers,
  evaluateWhereClause,
  validateT1QL,
  formatT1QL,
  getQueryDescription,
  estimateSegmentSize,
  getT1QLSuggestions
};