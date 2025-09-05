// Componente ColumnCustomizer - Sistema de columnas personalizables estilo Shopify
// Actualizado v4.0 con definición exacta de columnas del listado principal
import React from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

// COLUMNAS DISPONIBLES SEGÚN DEFINICIÓN v4.0
// SE MANTIENEN: 14 columnas configurables
// SE ELIMINAN: Nota, Identificación, Exento de impuestos, Se puede fusionar, 
//             Se puede eliminar, Fecha de actualización, Método de pago preferido
export const AVAILABLE_COLUMNS = [
  { key: 'name', label: 'Nombre del cliente', required: true, visible: true },
  { key: 'emailSubscription', label: 'Suscripción por correo electrónico', required: false, visible: true },
  { key: 'smsSubscription', label: 'Suscripción por SMS', required: false, visible: true },
  { key: 'email', label: 'Correo electrónico', required: false, visible: true },
  { key: 'phone', label: 'Teléfono', required: false, visible: true },
  { key: 'location', label: 'Ubicación', required: false, visible: true },
  { key: 'zipCode', label: 'Código postal', required: false, visible: false },
  { key: 'orders', label: 'Pedidos (número de órdenes)', required: false, visible: true },
  { key: 'totalSpent', label: 'Importe gastado (lifetime spend)', required: false, visible: true },
  { key: 'language', label: 'Idioma del cliente', required: false, visible: false },
  { key: 'createdAt', label: 'Fecha en la que se agregó el cliente', required: false, visible: false },
  { key: 'storeCredit', label: 'Store Credit disponible', required: false, visible: false },
  { key: 'canInvoice', label: 'Se puede facturar', required: false, visible: false },
  { key: 'loyaltyLevel', label: 'Nivel de lealtad', required: false, visible: false }
  // NOTA: Las siguientes columnas NO aparecen aquí porque fueron eliminadas:
  // - Nota (solo en detalle de cliente)
  // - Identificación (control interno, no visible al seller)
  // - Exento de impuestos (se mantiene en backend para fase 2)
  // - Se puede fusionar (funcionalidad disponible en acciones, no como columna)
  // - Se puede eliminar (funcionalidad disponible en acciones, no como columna)
  // - Fecha de actualización del cliente (se mantiene en backend, no en front)
  // - Método de pago preferido (eliminada completamente)
];

// Configuración por defecto (7 columnas más importantes)
export const DEFAULT_VISIBLE_COLUMNS = [
  'name',
  'emailSubscription', 
  'email',
  'phone',
  'location',
  'orders',
  'totalSpent'
];

const ColumnCustomizer = ({ 
  isOpen, 
  onClose, 
  allColumns = AVAILABLE_COLUMNS, 
  visibleColumns, 
  onToggleColumn, 
  onResetToDefault 
}) => {
  const visibleCount = visibleColumns.length;
  const totalCount = allColumns.length;

  const handleToggle = (columnKey) => {
    onToggleColumn(columnKey);
  };

  const handleResetToDefault = () => {
    onResetToDefault(DEFAULT_VISIBLE_COLUMNS);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Editar columnas"
      size="md"
    >
      <div className="space-y-4">
        {/* Counter */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-200">
          <span className="body-2 text-secondary">
            {visibleCount} de {totalCount} columnas visibles
          </span>
          <Button variant="ghost" size="sm" onClick={handleResetToDefault}>
            Restaurar por defecto
          </Button>
        </div>

        {/* Column List */}
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {allColumns.map((column) => {
            const isVisible = visibleColumns.includes(column.key);
            const isRequired = column.required;
            const canToggle = !isRequired && (visibleCount > 2 || !isVisible) && (visibleCount < 12 || isVisible);

            return (
              <div 
                key={column.key} 
                className="flex items-center p-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {/* Eye Icon */}
                <button
                  onClick={() => handleToggle(column.key)}
                  disabled={!canToggle}
                  className={`mr-3 text-lg transition-colors ${
                    !canToggle 
                      ? 'opacity-50 cursor-not-allowed' 
                      : 'hover:text-primary cursor-pointer'
                  }`}
                  title={
                    isRequired 
                      ? 'Esta columna es obligatoria' 
                      : isVisible 
                        ? 'Ocultar columna' 
                        : 'Mostrar columna'
                  }
                >
                  {isRequired ? (
                    <span className="text-gray-400">•</span>
                  ) : isVisible ? (
                    <span className="text-primary">👁️</span>
                  ) : (
                    <span className="text-gray-400">👁️‍🗨️</span>
                  )}
                </button>

                {/* Column Name */}
                <div className="flex-1">
                  <span className={`body-2 ${
                    isRequired 
                      ? 'text-secondary font-medium' 
                      : 'text-primary'
                  }`}>
                    {column.label}
                  </span>
                  {isRequired && (
                    <span className="ml-2 text-xs text-muted">(Obligatoria)</span>
                  )}
                  {column.key === 'loyaltyLevel' && (
                    <span className="ml-2 text-xs text-blue-600">(Fase 2)</span>
                  )}
                </div>

                {/* Status Indicator */}
                {isVisible && !isRequired && (
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                )}
              </div>
            );
          })}
        </div>

        {/* Helper Text */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="body-3 text-secondary space-y-1">
            <p><strong>👁️</strong> = Columna visible</p>
            <p><strong>👁️‍🗨️</strong> = Columna oculta</p>
            <p><strong>•</strong> = Columna obligatoria (no se puede ocultar)</p>
            <p className="text-muted">
              Mínimo 2 columnas, máximo 12 columnas visibles simultáneamente
            </p>
            <p className="text-blue-600 text-xs">
              <strong>Nota:</strong> Se eliminaron 7 columnas según especificaciones v4.0
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button 
            variant="secondary" 
            onClick={onClose}
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button 
            variant="primary" 
            onClick={onClose}
            className="flex-1"
          >
            Aplicar cambios
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ColumnCustomizer;