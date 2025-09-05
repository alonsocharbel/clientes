// Tabla de edición masiva de clientes
import React, { useState, useEffect } from 'react';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

const BulkEditTable = ({ customers, onSave, onCancel }) => {
  const [editData, setEditData] = useState({});
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    // Inicializar datos editables
    const initialData = {};
    customers.forEach(customer => {
      initialData[customer.id] = {
        name: customer.name || '',
        lastName: customer.lastName || '',
        email: customer.email || '',
        marketingEmail: customer.marketingConsent?.email || false,
        tags: [...(customer.tags || [])]
      };
    });
    setEditData(initialData);
  }, [customers]);

  const handleFieldChange = (customerId, field, value) => {
    setEditData(prev => ({
      ...prev,
      [customerId]: {
        ...prev[customerId],
        [field]: value
      }
    }));
    setHasChanges(true);
  };

  const handleTagsChange = (customerId, newTags) => {
    setEditData(prev => ({
      ...prev,
      [customerId]: {
        ...prev[customerId],
        tags: newTags
      }
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    // Preparar datos para guardar
    const updates = [];
    Object.keys(editData).forEach(customerId => {
      const originalCustomer = customers.find(c => c.id === customerId);
      const editedData = editData[customerId];
      
      // Comparar cambios
      const hasFieldChanges = (
        editedData.name !== originalCustomer.name ||
        editedData.lastName !== originalCustomer.lastName ||
        editedData.email !== originalCustomer.email ||
        editedData.marketingEmail !== originalCustomer.marketingConsent?.email ||
        JSON.stringify(editedData.tags.sort()) !== JSON.stringify((originalCustomer.tags || []).sort())
      );

      if (hasFieldChanges) {
        updates.push({
          id: customerId,
          changes: editedData
        });
      }
    });

    console.log('Guardando cambios masivos:', updates);
    onSave(updates);
  };

  const removeTag = (customerId, tagToRemove) => {
    const currentTags = editData[customerId]?.tags || [];
    const newTags = currentTags.filter(tag => tag !== tagToRemove);
    handleTagsChange(customerId, newTags);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <button 
              onClick={onCancel}
              className="text-secondary hover:text-primary"
              title="Volver a lista"
            >
              ← Atrás
            </button>
            <h1 className="heading-1 text-primary">
              Editando {customers.length} clientes
            </h1>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSave}
            disabled={!hasChanges}
          >
            Guardar
          </Button>
        </div>
      </div>

      {/* Editable Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left body-2 font-medium text-secondary uppercase tracking-wider">
                  Nombre
                </th>
                <th className="px-4 py-3 text-left body-2 font-medium text-secondary uppercase tracking-wider">
                  Apellido
                </th>
                <th className="px-4 py-3 text-left body-2 font-medium text-secondary uppercase tracking-wider">
                  Etiquetas
                </th>
                <th className="px-4 py-3 text-left body-2 font-medium text-secondary uppercase tracking-wider">
                  Correo electrónico
                </th>
                <th className="px-4 py-3 text-left body-2 font-medium text-secondary uppercase tracking-wider">
                  Acepta email marketing
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {customers.map((customer, index) => {
                const data = editData[customer.id] || {};
                return (
                  <tr key={customer.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    {/* Nombre */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <input
                        type="text"
                        value={data.name || ''}
                        onChange={(e) => handleFieldChange(customer.id, 'name', e.target.value)}
                        className="form-input w-full text-sm"
                        placeholder="Nombre"
                      />
                    </td>

                    {/* Apellido */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <input
                        type="text"
                        value={data.lastName || ''}
                        onChange={(e) => handleFieldChange(customer.id, 'lastName', e.target.value)}
                        className="form-input w-full text-sm"
                        placeholder="Apellido"
                      />
                    </td>

                    {/* Etiquetas */}
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1 min-h-6">
                        {(data.tags || []).map((tag, tagIndex) => (
                          <span
                            key={tagIndex}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                          >
                            {tag}
                            <button
                              type="button"
                              onClick={() => removeTag(customer.id, tag)}
                              className="hover:text-red-600 ml-1"
                              title="Eliminar etiqueta"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Email */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <input
                        type="email"
                        value={data.email || ''}
                        onChange={(e) => handleFieldChange(customer.id, 'email', e.target.value)}
                        className="form-input w-full text-sm"
                        placeholder="correo@ejemplo.com"
                      />
                    </td>

                    {/* Marketing Email */}
                    <td className="px-4 py-3 whitespace-nowrap text-center">
                      <input
                        type="checkbox"
                        checked={data.marketingEmail || false}
                        onChange={(e) => handleFieldChange(customer.id, 'marketingEmail', e.target.checked)}
                        className="form-checkbox"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Info */}
      {hasChanges && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-yellow-800">
            <span className="text-lg">⚠️</span>
            <span className="body-2">
              Tienes cambios sin guardar. Asegúrate de hacer clic en "Guardar" antes de salir.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkEditTable;
