// Modal para agregar clientes a segmentos
import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const AddToSegmentModal = ({ 
  isOpen, 
  onClose, 
  selectedCustomers = [], 
  onSave,
  availableSegments = []
}) => {
  const [selectedSegmentId, setSelectedSegmentId] = useState('');
  const [showCreateNew, setShowCreateNew] = useState(false);
  const [newSegmentData, setNewSegmentData] = useState({
    name: '',
    description: '',
    color: '#2980B9'
  });

  const handleSave = () => {
    if (!selectedSegmentId && !showCreateNew) {
      alert('Por favor selecciona un segmento');
      return;
    }

    if (showCreateNew) {
      if (!newSegmentData.name.trim()) {
        alert('Por favor ingresa un nombre para el segmento');
        return;
      }
      
      // Crear nuevo segmento y agregar clientes
      const newSegment = {
        id: `segment_${Date.now()}`,
        name: newSegmentData.name,
        description: newSegmentData.description,
        color: newSegmentData.color,
        automated: false,
        customerCount: selectedCustomers.length
      };
      
      onSave({
        action: 'create_and_add',
        segment: newSegment,
        customerIds: selectedCustomers.map(c => c.id)
      });
    } else {
      // Agregar a segmento existente
      onSave({
        action: 'add_to_existing',
        segmentId: selectedSegmentId,
        customerIds: selectedCustomers.map(c => c.id)
      });
    }
    
    handleClose();
  };

  const handleClose = () => {
    setSelectedSegmentId('');
    setShowCreateNew(false);
    setNewSegmentData({
      name: '',
      description: '',
      color: '#2980B9'
    });
    onClose();
  };

  const segmentColors = [
    '#2980B9', '#E74C3C', '#27AE60', '#F39C12', 
    '#9B59B6', '#1ABC9C', '#34495E', '#E67E22'
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={`Agregar ${selectedCustomers.length} cliente${selectedCustomers.length !== 1 ? 's' : ''} a segmento`}
      size="lg"
    >
      <div className="space-y-6">
        {/* Resumen de clientes seleccionados */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h4 className="body-2 font-medium text-blue-800 mb-2">
            Clientes seleccionados ({selectedCustomers.length})
          </h4>
          <div className="max-h-32 overflow-y-auto space-y-1">
            {selectedCustomers.slice(0, 5).map(customer => (
              <div key={customer.id} className="body-3 text-blue-700">
                {customer.name} {customer.lastName} ({customer.email})
              </div>
            ))}
            {selectedCustomers.length > 5 && (
              <div className="body-3 text-blue-600 italic">
                ... y {selectedCustomers.length - 5} cliente{selectedCustomers.length - 5 !== 1 ? 's' : ''} más
              </div>
            )}
          </div>
        </div>

        {/* Opciones de segmento */}
        <div>
          <div className="flex items-center gap-4 mb-4">
            <label className="flex items-center">
              <input
                type="radio"
                name="segment-option"
                checked={!showCreateNew}
                onChange={() => setShowCreateNew(false)}
                className="mr-2"
              />
              <span className="body-2">Agregar a segmento existente</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="segment-option"
                checked={showCreateNew}
                onChange={() => setShowCreateNew(true)}
                className="mr-2"
              />
              <span className="body-2">Crear nuevo segmento</span>
            </label>
          </div>

          {!showCreateNew ? (
            /* Seleccionar segmento existente */
            <div>
              <label className="form-label">Seleccionar segmento</label>
              <select
                value={selectedSegmentId}
                onChange={(e) => setSelectedSegmentId(e.target.value)}
                className="form-input"
              >
                <option value="">Selecciona un segmento...</option>
                {availableSegments.map(segment => (
                  <option key={segment.id} value={segment.id}>
                    {segment.icon} {segment.name} ({segment.customerCount} clientes)
                  </option>
                ))}
              </select>
              
              {selectedSegmentId && (
                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                  {(() => {
                    const segment = availableSegments.find(s => s.id === selectedSegmentId);
                    return segment ? (
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span style={{ color: segment.color }}>
                            {segment.icon}
                          </span>
                          <span className="body-2 font-medium">{segment.name}</span>
                          <span className="badge badge-neutral text-xs">
                            {segment.customerCount + selectedCustomers.length} clientes total
                          </span>
                        </div>
                        <p className="body-3 text-secondary">{segment.description}</p>
                      </div>
                    ) : null;
                  })()}
                </div>
              )}
            </div>
          ) : (
            /* Crear nuevo segmento */
            <div className="space-y-4">
              <div>
                <label className="form-label">Nombre del segmento</label>
                <input
                  type="text"
                  value={newSegmentData.name}
                  onChange={(e) => setNewSegmentData(prev => ({
                    ...prev,
                    name: e.target.value
                  }))}
                  placeholder="Ej: Clientes Premium, Mayoristas, etc."
                  className="form-input"
                />
              </div>
              
              <div>
                <label className="form-label">Descripción (opcional)</label>
                <textarea
                  value={newSegmentData.description}
                  onChange={(e) => setNewSegmentData(prev => ({
                    ...prev,
                    description: e.target.value
                  }))}
                  placeholder="Describe las características de este segmento..."
                  rows={3}
                  className="form-input"
                />
              </div>
              
              <div>
                <label className="form-label">Color del segmento</label>
                <div className="flex gap-2 mt-2">
                  {segmentColors.map(color => (
                    <button
                      key={color}
                      onClick={() => setNewSegmentData(prev => ({
                        ...prev,
                        color
                      }))}
                      className={`w-8 h-8 rounded-full border-2 ${
                        newSegmentData.color === color 
                          ? 'border-gray-600 scale-110' 
                          : 'border-gray-300 hover:border-gray-400'
                      } transition-all`}
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
              
              {newSegmentData.name && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="body-3 text-secondary mb-1">Vista previa:</div>
                  <div className="flex items-center gap-2">
                    <span style={{ color: newSegmentData.color }}>📁</span>
                    <span className="body-2 font-medium">{newSegmentData.name}</span>
                    <span className="badge badge-neutral text-xs">
                      {selectedCustomers.length} cliente{selectedCustomers.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  {newSegmentData.description && (
                    <p className="body-3 text-secondary mt-1">{newSegmentData.description}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Acciones */}
        <div className="flex gap-3 pt-4 border-t">
          <Button 
            variant="secondary" 
            onClick={handleClose}
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSave}
            className="flex-1"
            disabled={!showCreateNew && !selectedSegmentId}
          >
            {showCreateNew ? 'Crear segmento y agregar' : 'Agregar a segmento'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default AddToSegmentModal;