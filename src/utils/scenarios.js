// Utilidades de escenarios
import { mockCustomers } from '../data/mockCustomers';

// Aplicar filtros de escenario a la lista de clientes
export const applyScenarioFilters = (scenario, customers = mockCustomers) => {
  if (!scenario || !scenario.data) return customers;
  
  const { data } = scenario;
  let filteredCustomers = [...customers];
  
  // Filtro por país
  if (data.country && data.country !== 'ALL') {
    filteredCustomers = filteredCustomers.filter(c => c.country === data.country);
  }
  
  // Filtro por nivel de lealtad
  if (data.loyaltyLevel) {
    filteredCustomers = filteredCustomers.filter(c => c.loyaltyLevel === data.loyaltyLevel);
  }
  
  // Filtro por nivel de riesgo
  if (data.riskLevel) {
    filteredCustomers = filteredCustomers.filter(c => c.riskLevel === data.riskLevel);
  }
  
  // Filtro por store credit
  if (data.storeCredit === 'active') {
    filteredCustomers = filteredCustomers.filter(c => c.storeCredit > 0);
  } else if (data.storeCredit === 0) {
    filteredCustomers = filteredCustomers.filter(c => c.storeCredit === 0);
  }
  
  // Filtro personalizado
  if (data.customerFilter && typeof data.customerFilter === 'function') {
    filteredCustomers = data.customerFilter(filteredCustomers);
  }
  
  // Límite de cantidad
  if (data.customers === 'normal_10') {
    filteredCustomers = filteredCustomers.slice(0, 10);
  } else if (data.customers === []) {
    filteredCustomers = [];
  }
  
  return filteredCustomers;
};

// Obtener datos específicos del escenario
export const getScenarioData = (scenario) => {
  if (!scenario || !scenario.data) return {};
  
  return {
    showEmptyState: scenario.data.showEmptyState || false,
    page: scenario.data.page || 'customer-list',
    formState: scenario.data.formState || 'clean',
    formMode: scenario.data.formMode || 'create',
    formErrors: scenario.data.formErrors || {},
    customerProfile: scenario.data.customerProfile || null,
    focusCustomer: scenario.data.focusCustomer || null
  };
};

// Determinar si mostrar estado vacío
export const shouldShowEmptyState = (scenario, customers) => {
  const scenarioData = getScenarioData(scenario);
  return scenarioData.showEmptyState || customers.length === 0;
};

// Obtener cliente de enfoque del escenario
export const getFocusCustomerFromScenario = (scenario) => {
  if (!scenario || !scenario.data) return null;
  
  const { focusCustomer, customerProfile } = scenario.data;
  
  // Si es un objeto cliente completo
  if (focusCustomer && typeof focusCustomer === 'object') {
    return focusCustomer;
  }
  
  // Si es un ID de cliente
  if (focusCustomer && typeof focusCustomer === 'string') {
    return mockCustomers.find(c => c.id === focusCustomer) || null;
  }
  
  // Si es un customerProfile ID
  if (customerProfile && typeof customerProfile === 'string') {
    return mockCustomers.find(c => c.id === customerProfile) || null;
  }
  
  return null;
};

// Obtener configuración de formulario del escenario
export const getFormConfigFromScenario = (scenario) => {
  const scenarioData = getScenarioData(scenario);
  
  return {
    mode: scenarioData.formMode,
    state: scenarioData.formState,
    errors: scenarioData.formErrors,
    customer: getFocusCustomerFromScenario(scenario)
  };
};

// Verificar si el escenario debe mostrar una página específica
export const shouldNavigateToPage = (scenario, currentPage) => {
  const scenarioData = getScenarioData(scenario);
  return scenarioData.page && scenarioData.page !== currentPage;
};

// Generar métricas basadas en el escenario
export const generateScenarioMetrics = (scenario, customers) => {
  const filteredCustomers = applyScenarioFilters(scenario, customers);
  
  const metrics = {
    totalCustomers: filteredCustomers.length,
    activeCustomers: filteredCustomers.filter(c => c.status === 'active').length,
    vipCustomers: filteredCustomers.filter(c => c.loyaltyLevel === 'gold').length,
    averageOrderValue: 0,
    totalStoreCredit: filteredCustomers.reduce((sum, c) => sum + c.storeCredit, 0),
    loyaltyPointsIssued: filteredCustomers.reduce((sum, c) => sum + c.loyaltyPoints, 0)
  };
  
  // Calcular AOV
  const totalSpent = filteredCustomers.reduce((sum, c) => sum + c.totalSpent, 0);
  const totalOrders = filteredCustomers.reduce((sum, c) => sum + c.orderCount, 0);
  metrics.averageOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0;
  
  return metrics;
};

// Obtener título de escenario para mostrar en la UI
export const getScenarioTitle = (scenario) => {
  if (!scenario) return 'Escenario Normal';
  return `${scenario.name} - ${scenario.description}`;
};

// Verificar si un escenario está activo
export const isScenarioActive = (currentScenario, scenarioId) => {
  return currentScenario && currentScenario.id === scenarioId;
};

// Obtener color de badge según el tipo de escenario
export const getScenarioBadgeColor = (scenario) => {
  if (!scenario || !scenario.category) return 'neutral';
  
  const colorMap = {
    'Estados Generales': 'neutral',
    'Tipos de Cliente': 'success',
    'Store Credit': 'warning',
    'Programa de Lealtad': 'success',
    'Formularios': 'error',
    'Geografía LATAM': 'primary',
    'Niveles de Riesgo': 'warning',
    'Navegación': 'neutral'
  };
  
  return colorMap[scenario.category] || 'neutral';
};

export default {
  applyScenarioFilters,
  getScenarioData,
  shouldShowEmptyState,
  getFocusCustomerFromScenario,
  getFormConfigFromScenario,
  shouldNavigateToPage,
  generateScenarioMetrics,
  getScenarioTitle,
  isScenarioActive,
  getScenarioBadgeColor
};
