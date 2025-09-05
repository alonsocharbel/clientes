// Modal para agregar/eliminar etiquetas masivamente
import React, { useState, useMemo } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const BulkTagModal = ({ 
  isOpen, 
  onClose, 
  type = 'add', // 'add' o 'remove'
  selectedCustomers = [],
  allTags = [],
  onSave 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);

  const isAddMode = type === 'add';
  const title = isAddMode ? `Etiquetar a ${selectedCustomers.length} clientes` : `Eliminar etiquetas de ${selectedCustomers.length} clientes`;

  // Filtrar etiquetas disponibles según búsqueda
  const filteredAvailableTags = useMemo(() => {
    if (!searchTerm) return allTags;
    return allTags.filter(tag => 
      tag.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [allTags, searchTerm]);

  // Verificar si el término de búsqueda es una nueva etiqueta
  const isNewTag = useMemo(() => {
    if (!searchTerm.trim() || !isAddMode) return false;
    return !allTags.some(tag => 
      tag.toLowerCase() === searchTerm.trim().toLowerCase()
    );
  }, [allTags, searchTerm, isAddMode]);

  const handleTagToggle = (tag) => {
    setSelectedTags(prev => {
      if (prev.includes(tag)) {
        return prev.filter(t => t !== tag);
      } else {
        return [...prev, tag];
      }
    });
  };

  const handleAddNewTag = () => {
    const newTag = searchTerm.trim();
    if (newTag && !selectedTags.includes(newTag)) {
      setSelectedTags(prev => [...prev, newTag]);
      setSearchTerm('');
    }
  };

  const handleSave = () => {
    if (selectedTags.length === 0) return;
    
    console.log(`${isAddMode ? 'Agregando' : 'Eliminando'} etiquetas:`, selectedTags, 'a clientes:', selectedCustomers.map(c => c.id));
    
    onSave({
      type,
      tags: selectedTags,
      customerIds: selectedCustomers.map(c => c.id)
    });
    
    // Reset y cerrar
    setSelectedTags([]);
    setSearchTerm('');
    onClose();
  };

  const handleCancel = () => {
    setSelectedTags([]);
    setSearchTerm('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleCancel}
      title={title}
      size="md"
    >
      <div className="space-y-4">
        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={isAddMode ? "Buscar o crear etiquetas" : "Buscar etiquetas"}
            className="form-input w-full pr-10"
            autoFocus
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          )}
        </div>

        {/* Add New Tag Option (solo en modo agregar) */}
        {isAddMode && isNewTag && (
          <div 
            onClick={handleAddNewTag}
            className="flex items-center gap-2 p-2 rounded-lg border border-blue-200 bg-blue-50 cursor-pointer hover:bg-blue-100 transition-colors"
          >
            <span className="text-blue-600 font-bold">⊕</span>
            <span className="body-2 text-blue-800">
              Agregar "{searchTerm}"
            </span>
          </div>
        )}

        {/* Available Tags */}
        <div>
          <h3 className="body-2 font-medium text-secondary mb-3">
            {isAddMode ? 'Disponibles' : 'Selecciona etiquetas para eliminar'}
          </h3>
          
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {filteredAvailableTags.length === 0 ? (
              <div className="text-center py-8 text-secondary">
                <div className="text-2xl mb-2">🏷️</div>
                <p className="body-2">
                  {searchTerm 
                    ? 'No se encontraron etiquetas' 
                    : 'No hay etiquetas disponibles'
                  }
                </p>
              </div>
            ) : (
              filteredAvailableTags.map((tag, index) => (
                <label 
                  key={index} 
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedTags.includes(tag)}
                    onChange={() => handleTagToggle(tag)}
                    className="form-checkbox"
                  />
                  <span className="body-2 text-primary">{tag}</span>
                </label>
              ))
            )}
          </div>
        </div>

        {/* Selected Tags Preview */}
        {selectedTags.length > 0 && (
          <div className="border-t pt-4">
            <h4 className="body-2 font-medium text-secondary mb-2">
              {isAddMode ? 'Etiquetas a agregar:' : 'Etiquetas a eliminar:'} ({selectedTags.length})
            </h4>
            <div className="flex flex-wrap gap-1">
              {selectedTags.map((tag, index) => (
                <span
                  key={index}
                  className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full ${
                    isAddMode 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleTagToggle(tag)}
                    className="hover:opacity-70 ml-1"
                    title="Quitar"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button 
            variant="secondary" 
            onClick={handleCancel}
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSave}
            disabled={selectedTags.length === 0}
            className="flex-1"
          >
            {isAddMode ? 'Agregar' : 'Eliminar'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default BulkTagModal;
