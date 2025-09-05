// Barra de acciones masivas para selección múltiple
import React, { useState } from 'react';
import Button from '../ui/Button';

const BulkActionBar = ({ 
  selectedCount = 0,
  onBulkEdit,
  onAddTags,
  onRemoveTags,
  onAddToSegment,
  onSendCommunication,
  onDelete,
  onDeselectAll
}) => {
  const [showDropdown, setShowDropdown] = useState(false);

  if (selectedCount === 0) {
    return null;
  }

  const handleAction = (action) => {
    setShowDropdown(false);
    action();
  };

  return (
    <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
      <div className="flex items-center gap-3">
        <span className="body-2 text-blue-800">
          {selectedCount} cliente{selectedCount !== 1 ? 's' : ''} seleccionado{selectedCount !== 1 ? 's' : ''}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={onDeselectAll}
          className="text-blue-600 hover:text-blue-800"
        >
          Deseleccionar todos
        </Button>
      </div>
      
      <div className="flex items-center gap-2">
        {/* Acción principal: Edición masiva */}
        <Button 
          variant="secondary" 
          size="sm" 
          onClick={onBulkEdit}
          className="whitespace-nowrap"
        >
          ✏️ Edición masiva
        </Button>
        
        {/* Dropdown de más acciones */}
        <div className="relative">
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={() => setShowDropdown(!showDropdown)}
            className="whitespace-nowrap"
          >
            Más acciones ▼
          </Button>
          
          {showDropdown && (
            <>
              {/* Dropdown menu */}
              <div className="absolute top-full right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-48">
                <div className="py-1">
                  {/* Acciones de etiquetas */}
                  <button
                    type="button"
                    onClick={() => handleAction(onAddTags)}
                    className="w-full px-4 py-2 text-left hover:bg-gray-50 body-2 flex items-center gap-2 cursor-pointer"
                  >
                    <span>🏷️</span>
                    <span>Agregar etiquetas</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(onRemoveTags)}
                    className="w-full px-4 py-2 text-left hover:bg-gray-50 body-2 flex items-center gap-2 cursor-pointer"
                  >
                    <span>🗑️</span>
                    <span>Eliminar etiquetas</span>
                  </button>
                  
                  <hr className="my-1" />
                  
                  {/* Acciones de agrupaciones */}
                  <button
                    type="button"
                    onClick={() => handleAction(onAddToSegment)}
                    className="w-full px-4 py-2 text-left hover:bg-gray-50 body-2 flex items-center gap-2 cursor-pointer"
                  >
                    <span>👥</span>
                    <span>Agregar a agrupación</span>
                  </button>
                  
                  {/* Comunicación */}
                  <button
                    type="button"
                    onClick={() => handleAction(onSendCommunication)}
                    className="w-full px-4 py-2 text-left hover:bg-gray-50 body-2 flex items-center gap-2 cursor-pointer"
                  >
                    <span>📩</span>
                    <span>Enviar comunicación</span>
                  </button>
                  
                  <hr className="my-1" />
                  
                  {/* Acción destructiva */}
                  <button
                    type="button"
                    onClick={() => handleAction(() => {
                      const confirmed = window.confirm(
                        `¿Estás seguro de que quieres eliminar ${selectedCount} cliente${selectedCount !== 1 ? 's' : ''}?`
                      );
                      if (confirmed && onDelete) {
                        onDelete();
                      }
                    })}
                    className="w-full px-4 py-2 text-left hover:bg-red-50 text-red-600 body-2 flex items-center gap-2 cursor-pointer"
                  >
                    <span>❌</span>
                    <span>Eliminar clientes</span>
                  </button>
                </div>
              </div>
              
              {/* Overlay para cerrar dropdown - movido después del menu */}
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowDropdown(false)}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default BulkActionBar;