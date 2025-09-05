import React, { useState, useRef } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const ImportModal = ({ isOpen, onClose }) => {
  const [importOptions, setImportOptions] = useState({
    overwriteExisting: false,
    createSegmentTags: false
  });
  
  const [fileInfo, setFileInfo] = useState({
    name: 'sellers_SP_01-09-2025 (1).csv',
    size: '7,72 kB',
    type: 'CSV'
  });
  const [hasFile, setHasFile] = useState(true);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleImportOptionsChange = (option, value) => {
    setImportOptions(prev => ({
      ...prev,
      [option]: value
    }));
  };

  const handleImportSubmit = () => {
    console.log('Importando clientes con opciones:', importOptions);
    
    // Simular proceso exitoso
    alert('✅ Archivo importado exitosamente');
    onClose();
    setImportOptions({ overwriteExisting: false, createSegmentTags: false });
  };

  const handleReplaceFile = () => {
    fileInputRef.current?.click();
  };
  
  const handleFileSelect = (file) => {
    if (file && (file.type === 'text/csv' || file.name.endsWith('.csv') || file.name.endsWith('.xlsx'))) {
      const sizeInKB = (file.size / 1024).toFixed(2);
      setFileInfo({
        name: file.name,
        size: `${sizeInKB} kB`,
        type: file.name.endsWith('.xlsx') ? 'XLSX' : 'CSV'
      });
      setHasFile(true);
    } else {
      alert('Por favor selecciona un archivo CSV o XLSX válido');
    }
  };
  
  const handleFileInputChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };
  
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  
  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };
  
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleDownloadSample = () => {
    // En una implementación real, descargaría un CSV de muestra
    console.log('Descargando CSV de muestra...');
  };

  const handleClose = () => {
    setImportOptions({ overwriteExisting: false, createSegmentTags: false });
    setIsDragOver(false);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={
        <div className="flex items-center gap-2">
          <span>Importar clientes por CSV</span>
          <svg className="w-4 h-4 text-gray-400 cursor-help" fill="currentColor" viewBox="0 0 20 20" title="Más información sobre la importación">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        </div>
      }
      size="lg"
    >
      <div className="space-y-6">
        {/* File Upload Area */}
        {hasFile ? (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors bg-gray-50/50">
            <div className="flex justify-center mb-4">
              <div className="w-12 h-12 bg-white rounded-lg border border-gray-200 flex items-center justify-center shadow-sm">
                <svg className="w-6 h-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-900">
                {fileInfo.name}
              </p>
              <div className="inline-flex items-center bg-gray-200 px-2 py-1 rounded text-xs text-gray-700 font-medium">
                {fileInfo.type} {fileInfo.size}
              </div>
            </div>
            <div className="mt-6">
              <Button 
                variant="secondary" 
                size="sm"
                onClick={handleReplaceFile}
                className="text-sm px-4 py-2 border-gray-300 hover:bg-gray-50"
              >
                Reemplazar archivo
              </Button>
            </div>
          </div>
        ) : (
          <div 
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragOver 
                ? 'border-blue-400 bg-blue-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="text-5xl mb-4">📁</div>
            <h3 className="text-lg font-medium mb-2">
              {isDragOver ? 'Suelta el archivo aquí' : 'Sube tu archivo'}
            </h3>
            <p className="text-gray-600 mb-4">
              CSV o XLSX, Máximo 5MB
            </p>
            <Button variant="secondary" onClick={handleReplaceFile}>
              Seleccionar archivo
            </Button>
            <p className="text-xs text-gray-500 mt-2">
              o arrastra y suelta tu archivo
            </p>
          </div>
        )}
        
        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileInputChange}
          accept=".csv,.xlsx,.xls"
          className="hidden"
        />
        
        {/* Shopify Options */}
        <div className="space-y-4">
          <div className="flex items-start p-3 rounded-lg hover:bg-gray-50 transition-colors">
            <input 
              type="checkbox" 
              id="overwrite-customers"
              checked={importOptions.overwriteExisting}
              onChange={(e) => handleImportOptionsChange('overwriteExisting', e.target.checked)}
              className="mt-1 mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" 
            />
            <label htmlFor="overwrite-customers" className="text-sm text-gray-900 leading-5 cursor-pointer">
              Sobrescribe los clientes existentes que tengan el mismo correo electrónico o teléfono
            </label>
          </div>
          
          <div className="flex items-start p-3 rounded-lg hover:bg-gray-50 transition-colors">
            <input 
              type="checkbox" 
              id="add-tags-segment"
              checked={importOptions.createSegmentTags}
              onChange={(e) => handleImportOptionsChange('createSegmentTags', e.target.checked)}
              className="mt-1 mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" 
            />
            <label htmlFor="add-tags-segment" className="text-sm text-gray-900 leading-5 cursor-pointer">
              Agrega etiquetas a los clientes de este CSV y úsalas para crear un segmento
            </label>
          </div>
        </div>
        
        {/* Download Sample Link */}
        <div className="pt-2">
          <button 
            onClick={handleDownloadSample}
            className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
          >
            Descargar un CSV de muestra
          </button>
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
            onClick={handleImportSubmit}
            className="bg-gray-900 hover:bg-gray-800 text-white"
            disabled={!hasFile}
          >
            Importar clientes
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ImportModal;
