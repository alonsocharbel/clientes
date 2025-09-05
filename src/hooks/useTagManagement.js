// Hook para gestión de etiquetas
import { useMemo } from 'react';

export const useTagManagement = (customers) => {
  // Extraer todas las etiquetas únicas de los clientes
  const allTags = useMemo(() => {
    const tagSet = new Set();
    customers.forEach(customer => {
      if (customer.tags && Array.isArray(customer.tags)) {
        customer.tags.forEach(tag => tagSet.add(tag));
      }
    });
    return Array.from(tagSet).sort();
  }, [customers]);

  // Aplicar cambios de etiquetas masivos
  const applyBulkTagChanges = (changes, updateCustomersCallback) => {
    const { type, tags, customerIds } = changes;
    
    console.log(`Aplicando cambios de etiquetas - Tipo: ${type}`, {
      tags,
      customerIds,
      affectedCustomers: customerIds.length
    });

    // Simular actualización de datos
    // En una app real, esto sería una llamada a API
    const updatedCustomers = customers.map(customer => {
      if (!customerIds.includes(customer.id)) {
        return customer;
      }

      let newTags = [...(customer.tags || [])];

      if (type === 'add') {
        // Agregar etiquetas (evitar duplicados)
        tags.forEach(tag => {
          if (!newTags.includes(tag)) {
            newTags.push(tag);
          }
        });
      } else if (type === 'remove') {
        // Eliminar etiquetas
        newTags = newTags.filter(tag => !tags.includes(tag));
      }

      return {
        ...customer,
        tags: newTags
      };
    });

    // Callback para actualizar el estado en el componente padre
    if (updateCustomersCallback) {
      updateCustomersCallback(updatedCustomers);
    }

    return updatedCustomers;
  };

  // Obtener estadísticas de etiquetas
  const getTagStats = () => {
    const stats = {};
    allTags.forEach(tag => {
      stats[tag] = customers.filter(customer => 
        customer.tags && customer.tags.includes(tag)
      ).length;
    });
    return stats;
  };

  // Obtener etiquetas más populares
  const getPopularTags = (limit = 10) => {
    const stats = getTagStats();
    return Object.entries(stats)
      .sort(([,a], [,b]) => b - a)
      .slice(0, limit)
      .map(([tag, count]) => ({ tag, count }));
  };

  // Validar si una etiqueta es válida
  const isValidTag = (tag) => {
    if (!tag || typeof tag !== 'string') return false;
    const trimmed = tag.trim();
    if (trimmed.length === 0) return false;
    if (trimmed.length > 50) return false; // Límite de caracteres
    // No permitir caracteres especiales problemáticos
    const invalidChars = /[<>'"&]/;
    return !invalidChars.test(trimmed);
  };

  // Normalizar etiqueta (limpiar espacios, capitalizar)
  const normalizeTag = (tag) => {
    if (!tag || typeof tag !== 'string') return '';
    return tag.trim()
      .replace(/\s+/g, ' ') // Reemplazar múltiples espacios por uno solo
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  return {
    allTags,
    applyBulkTagChanges,
    getTagStats,
    getPopularTags,
    isValidTag,
    normalizeTag
  };
};

export default useTagManagement;
