import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const ExportModal = ({ isOpen, onClose, selectedCount = 0 }) => {
  const [exportOptions, setExportOptions] = useState({
    clientSelection: selectedCount > 0 ? 'current' : 'all', // 'current' para página actual, 'all' para todos
    includeCustomerTags: true,
    fileFormat: 'csv_excel' // 'csv_excel' o 'csv_plain'
  });

  const handleOptionChange = (option, value) => {
    setExportOptions(prev => ({
      ...prev,
      [option]: value
    }));
  };

  const handleExport = () => {
    console.log('Exportando clientes con opciones:', exportOptions);
    
    // Simular descarga
    const clientsToExport = exportOptions.clientSelection === 'all' ? 'todos los clientes' : 
                           exportOptions.clientSelection === 'current' ? 'página actual' :
                           `${selectedCount} clientes seleccionados`;
    
    const format = exportOptions.fileFormat === 'csv_excel' ? 'CSV (Excel)' : 'CSV sin formato';
    
    alert(`✅ Exportando ${clientsToExport} en formato ${format}`);
    onClose();
  };

  const handleClose = () => {
    // Resetear solo si no hay clientes seleccionados
    if (selectedCount === 0) {
      setExportOptions({
        clientSelection: 'all',
        includeCustomerTags: true,
        fileFormat: 'csv_excel'
      });
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={
        <div className="flex items-center gap-2">
          <span>Exportar clientes</span>
          <svg className="w-4 h-4 text-gray-400 cursor-help" fill="currentColor" viewBox="0 0 20 20" title="Más información sobre la exportación">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        </div>
      }
      size="lg"
    >
      <div className="space-y-6">
        {/* Clientes seleccionados */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3">Clientes seleccionados</h3>
          <div className="space-y-2">
            {selectedCount > 0 && (
              <div className="flex items-start p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="radio"
                  name="clientSelection"
                  value="selected"
                  checked={exportOptions.clientSelection === 'selected'}
                  onChange={(e) => handleOptionChange('clientSelection', e.target.value)}
                  className="mt-0.5 mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <label className="cursor-pointer text-sm text-gray-900">
                  Clientes seleccionados ({selectedCount})
                </label>
              </div>
            )}
            
            <div className="flex items-start p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
              <input
                type="radio"
                name="clientSelection"
                value="current"
                checked={exportOptions.clientSelection === 'current'}
                onChange={(e) => handleOptionChange('clientSelection', e.target.value)}
                className="mt-0.5 mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <label className="cursor-pointer text-sm text-gray-900">Página actual</label>
            </div>
            
            <div className="flex items-start p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
              <input
                type="radio"
                name="clientSelection"
                value="all"
                checked={exportOptions.clientSelection === 'all'}
                onChange={(e) => handleOptionChange('clientSelection', e.target.value)}
                className="mt-0.5 mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <label className="cursor-pointer text-sm text-gray-900">Todos los clientes</label>
            </div>
          </div>
        </div>

        {/* Campos incluidos */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3">Campos incluidos</h3>
          <div className="bg-gray-50 p-4 rounded-lg border">
            <p className="text-xs text-gray-600 mb-4 leading-relaxed">
              De forma predeterminada, todas las exportaciones incluyen: nombre completo, identificación, 
              dirección, correo electrónico, número de teléfono, empresa, consentimiento de marketing, 
              pedidos, exenciones de impuestos.
            </p>
            
            <div className="space-y-2">
              <div className="flex items-start p-2 rounded hover:bg-white transition-colors">
                <input
                  type="checkbox"
                  checked={exportOptions.includeCustomerTags}
                  onChange={(e) => handleOptionChange('includeCustomerTags', e.target.checked)}
                  className="mt-1 mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="cursor-pointer text-sm text-gray-900 font-medium">
                  Etiquetas de cliente
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Formato de archivo */}
        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3">Formato de archivo</h3>
          <div className="space-y-2">
            <div className="flex items-start p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
              <input
                type="radio"
                name="fileFormat"
                value="csv_excel"
                checked={exportOptions.fileFormat === 'csv_excel'}
                onChange={(e) => handleOptionChange('fileFormat', e.target.value)}
                className="mt-0.5 mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <label className="cursor-pointer text-sm text-gray-900">
                CSV para Excel, Numbers u otros programas de hojas de cálculo
              </label>
            </div>
            
            <div className="flex items-start p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
              <input
                type="radio"
                name="fileFormat"
                value="csv_plain"
                checked={exportOptions.fileFormat === 'csv_plain'}
                onChange={(e) => handleOptionChange('fileFormat', e.target.value)}
                className="mt-0.5 mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              />
              <label className="cursor-pointer text-sm text-gray-900">Archivo CSV sin formato</label>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button 
            variant="secondary" 
            onClick={handleClose}
          >
            Cancelar
          </Button>
          <Button 
            variant="primary"
            onClick={handleExport}
            className="bg-gray-900 hover:bg-gray-800 text-white"
          >
            Exportar clientes
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ExportModal;
