// Hook para manejar selección múltiple en listas - FORMATO ANTERIOR CON CORRECCIONES MÍNIMAS
import { useState, useCallback, useMemo } from 'react';

export const useSelection = (items = [], getItemId = (item) => item.id) => {
  const [selectedIds, setSelectedIdsState] = useState(new Set());

  // Obtener todos los IDs disponibles (filtrar undefined/null)
  const allItemIds = useMemo(() => 
    items.filter(item => item && getItemId(item) != null).map(getItemId), 
    [items, getItemId]
  );

  // Verificar si todos están seleccionados
  const isAllSelected = useMemo(() => 
    allItemIds.length > 0 && allItemIds.every(id => selectedIds.has(id)),
    [allItemIds, selectedIds]
  );

  // Verificar si algunos están seleccionados (para estado intermedio)
  const isSomeSelected = useMemo(() => 
    selectedIds.size > 0 && !isAllSelected,
    [selectedIds.size, isAllSelected]
  );

  // Obtener array de IDs seleccionados
  const selectedIdsArray = useMemo(() => 
    Array.from(selectedIds),
    [selectedIds]
  );

  // Obtener items seleccionados
  const selectedItems = useMemo(() => 
    items.filter(item => {
      if (!item) return false;
      const itemId = getItemId(item);
      return itemId != null && selectedIds.has(itemId);
    }),
    [items, selectedIds, getItemId]
  );

  // Contar elementos seleccionados
  const selectedCount = selectedIds.size;

  // Verificar si un item específico está seleccionado
  const isSelected = useCallback((item) => {
    if (!item) return false;
    const id = getItemId(item);
    return id != null && selectedIds.has(id);
  }, [selectedIds, getItemId]);

  // Seleccionar/deseleccionar un item
  const toggleItem = useCallback((item) => {
    if (!item) return;
    const id = getItemId(item);
    if (id == null) return;
    
    setSelectedIdsState(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }, [getItemId]);

  // Seleccionar múltiples items
  const selectItems = useCallback((itemsToSelect) => {
    setSelectedIdsState(prev => {
      const newSet = new Set(prev);
      itemsToSelect.forEach(item => {
        if (item) {
          const id = getItemId(item);
          if (id != null) {
            newSet.add(id);
          }
        }
      });
      return newSet;
    });
  }, [getItemId]);

  // Deseleccionar múltiples items
  const deselectItems = useCallback((itemsToDeselect) => {
    setSelectedIdsState(prev => {
      const newSet = new Set(prev);
      itemsToDeselect.forEach(item => {
        if (item) {
          const id = getItemId(item);
          if (id != null) {
            newSet.delete(id);
          }
        }
      });
      return newSet;
    });
  }, [getItemId]);

  // Seleccionar todos
  const selectAll = useCallback(() => {
    setSelectedIdsState(new Set(allItemIds));
  }, [allItemIds]);

  // Deseleccionar todos
  const deselectAll = useCallback(() => {
    setSelectedIdsState(new Set());
  }, []);

  // Toggle entre seleccionar todos o ninguno
  const toggleAll = useCallback(() => {
    if (isAllSelected) {
      deselectAll();
    } else {
      selectAll();
    }
  }, [isAllSelected, deselectAll, selectAll]);

  // Función para establecer IDs seleccionados directamente
  const setSelectedIds = useCallback((ids) => {
    if (Array.isArray(ids)) {
      setSelectedIdsState(new Set(ids));
    } else if (ids instanceof Set) {
      setSelectedIdsState(new Set(ids));
    } else if (typeof ids === 'function') {
      setSelectedIdsState(prev => {
        const result = ids(Array.from(prev));
        return new Set(Array.isArray(result) ? result : []);
      });
    }
  }, []);

  return {
    // Estados
    selectedIds: selectedIdsArray,
    selectedItems,
    selectedCount,
    isAllSelected,
    isSomeSelected,
    
    // Funciones de verificación
    isSelected,
    
    // Funciones de manipulación
    toggleItem,
    selectItems,
    deselectItems,
    selectAll,
    deselectAll,
    toggleAll,
    setSelectedIds,
    
    // Alias para compatibilidad con Table component
    setSelectedRows: setSelectedIds,
    selectedRows: selectedIdsArray
  };
};

export default useSelection;