// Hook para manejar filtros y ordenamiento de clientes estilo Shopify
import { useState, useMemo } from 'react';

export const useSorting = () => {
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' o 'desc'

  // Opciones de ordenamiento disponibles (basadas en Shopify)
  const sortOptions = [
    { value: 'name', label: 'Nombre', field: 'name' },
    { value: 'email', label: 'Correo electrónico', field: 'email' },
    { value: 'spent_desc', label: 'Importe gastado (mayor a menor)', field: 'totalSpent', order: 'desc' },
    { value: 'spent_asc', label: 'Importe gastado (menor a mayor)', field: 'totalSpent', order: 'asc' },
    { value: 'orders_desc', label: 'Pedidos totales (mayor a menor)', field: 'orderCount', order: 'desc' },
    { value: 'orders_asc', label: 'Pedidos totales (menor a mayor)', field: 'orderCount', order: 'asc' },
    { value: 'last_order_desc', label: 'Fecha del último pedido (más reciente)', field: 'lastOrderDate', order: 'desc' },
    { value: 'last_order_asc', label: 'Fecha del último pedido (más antigua)', field: 'lastOrderDate', order: 'asc' },
    { value: 'created_desc', label: 'Fecha en que se agregó como cliente (más reciente)', field: 'createdAt', order: 'desc' },
    { value: 'created_asc', label: 'Fecha en que se agregó como cliente (más antigua)', field: 'createdAt', order: 'asc' },
    { value: 'updated_desc', label: 'Fecha de última actualización (más reciente)', field: 'updatedAt', order: 'desc' },
    { value: 'updated_asc', label: 'Fecha de última actualización (más antigua)', field: 'updatedAt', order: 'asc' },
    { value: 'customer_id_desc', label: 'ID del Cliente (más reciente a más antiguo)', field: 'customerId', order: 'desc' },
    { value: 'customer_id_asc', label: 'ID del Cliente (más antiguo a más reciente)', field: 'customerId', order: 'asc' }
  ];

  // Función para ordenar los datos
  const sortData = (data, sortValue = sortBy) => {
    const sortOption = sortOptions.find(opt => opt.value === sortValue);
    if (!sortOption) return data;

    const { field, order = 'asc' } = sortOption;
    
    return [...data].sort((a, b) => {
      let valueA = a[field];
      let valueB = b[field];
      
      // Manejar casos especiales
      if (field === 'name') {
        valueA = `${a.name} ${a.lastName}`.toLowerCase();
        valueB = `${b.name} ${b.lastName}`.toLowerCase();
      }
      
      // Manejar fechas
      if (field === 'lastOrderDate' || field === 'createdAt' || field === 'updatedAt') {
        valueA = new Date(valueA || 0);
        valueB = new Date(valueB || 0);
      }
      
      // Manejar valores nulos/undefined
      if (valueA == null && valueB == null) return 0;
      if (valueA == null) return order === 'asc' ? 1 : -1;
      if (valueB == null) return order === 'asc' ? -1 : 1;
      
      // Comparación básica
      let result = 0;
      if (valueA < valueB) result = -1;
      else if (valueA > valueB) result = 1;
      
      return order === 'desc' ? -result : result;
    });
  };

  const handleSortChange = (newSortValue) => {
    setSortBy(newSortValue);
    const sortOption = sortOptions.find(opt => opt.value === newSortValue);
    if (sortOption) {
      setSortOrder(sortOption.order || 'asc');
    }
  };

  return {
    sortBy,
    sortOrder,
    sortOptions,
    sortData,
    handleSortChange
  };
};

export const useFilters = () => {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Función para filtrar datos
  const filterData = (data, search = searchTerm) => {
    if (!search) return data;
    
    const searchLower = search.toLowerCase();
    return data.filter(customer => {
      // Buscar en múltiples campos como Shopify
      const searchFields = [
        customer.customerId?.toString(),
        customer.name,
        customer.lastName,
        customer.email,
        customer.phone,
        `${customer.name} ${customer.lastName}`,
        customer.addresses?.[0]?.city,
        customer.addresses?.[0]?.country,
        customer.tags?.join(' ')
      ].filter(Boolean).join(' ').toLowerCase();
      
      return searchFields.includes(searchLower);
    });
  };

  return {
    searchTerm,
    setSearchTerm,
    filterData
  };
};

export const useCustomerListLogic = () => {
  const { sortBy, sortOptions, sortData, handleSortChange } = useSorting();
  const { searchTerm, setSearchTerm, filterData } = useFilters();
  
  const processCustomers = (customers) => {
    // Aplicar filtros primero, luego ordenamiento
    let processedData = filterData(customers, searchTerm);
    processedData = sortData(processedData, sortBy);
    return processedData;
  };

  return {
    // Sorting
    sortBy,
    sortOptions,
    handleSortChange,
    
    // Filtering
    searchTerm,
    setSearchTerm,
    
    // Combined processing
    processCustomers
  };
};

export default useCustomerListLogic;
