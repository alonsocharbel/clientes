import { createContext, useContext, useState, useEffect } from 'react';
import mockCustomers from '../data/mockCustomers';

// Contexto para el sistema de escenarios
const ScenarioContext = createContext();

// Provider del contexto de escenarios
export const ScenarioProvider = ({ children }) => {
  const [currentScenario, setCurrentScenario] = useState(null);
  const [focusCustomer, setFocusCustomer] = useState(null);
  const [formState, setFormState] = useState({ mode: 'create', state: 'clean', errors: {} });

  const setScenario = (scenario) => {
    setCurrentScenario(scenario);
    console.log('🎭 Escenario cambiado a:', scenario?.name || 'Normal');
  };

  const resetScenario = () => {
    setCurrentScenario(null);
    console.log('🎭 Escenario reseteado a Normal');
  };

  // Obtener clientes filtrados según escenario actual
  const getFilteredCustomers = () => {
    if (!currentScenario) {
      return mockCustomers; // Escenario normal por defecto
    }

    switch (currentScenario.id) {
      case 'empty-state':
        return [];
      
      case 'single-customer':
        return mockCustomers.slice(0, 1);
      
      case 'few-customers':
        return mockCustomers.slice(0, 3);
      
      case 'many-customers':
        return mockCustomers;
      
      case 'vip-customer':
        return mockCustomers.filter(c => c.loyaltyLevel === 'gold');
      
      case 'risky-customer':
        return mockCustomers.filter(c => c.t1Score === 'low');
      
      default:
        return mockCustomers;
    }
  };

  // Verificar si debe mostrar estado vacío
  const shouldShowEmptyState = () => {
    const customers = getFilteredCustomers();
    return customers.length === 0;
  };

  // Obtener el cliente en foco para detalle/edición
  const getFocusCustomer = () => {
    return focusCustomer;
  };

  // Obtener estado del formulario
  const getFormState = () => {
    return formState;
  };

  // Establecer cliente en foco
  const setFocusCustomerById = (customerId) => {
    const customers = getFilteredCustomers();
    // Convertir customerId a número para comparar correctamente
    const customer = customers.find(c => c.id === parseInt(customerId, 10));
    setFocusCustomer(customer);
    if (customer) {
      setFormState({ mode: 'edit', state: 'clean', errors: {} });
    }
  };

  // Limpiar foco y establecer modo crear
  const clearFocusCustomer = () => {
    setFocusCustomer(null);
    setFormState({ mode: 'create', state: 'clean', errors: {} });
  };

  const value = {
    currentScenario,
    setScenario,
    resetScenario,
    getFilteredCustomers,
    shouldShowEmptyState,
    getFocusCustomer,
    getFormState,
    setFocusCustomerById,
    clearFocusCustomer
  };

  return (
    <ScenarioContext.Provider value={value}>
      {children}
    </ScenarioContext.Provider>
  );
};

// Hook para usar el contexto de escenarios
export const useScenario = () => {
  const context = useContext(ScenarioContext);
  if (!context) {
    throw new Error('useScenario must be used within a ScenarioProvider');
  }
  return context;
};

export default useScenario;
