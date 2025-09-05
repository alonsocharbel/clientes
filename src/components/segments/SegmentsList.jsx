// Lista principal de segmentos - Página principal de Segmentos
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSegments } from '../../hooks/useSegments';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';

const SegmentsList = () => {
  const navigate = useNavigate();
  const {
    segments,
    loading,
    searchTerm,
    setSearchTerm,
    selectedSegments,
    toggleSegmentSelection,
    selectAllSegments,
    clearSelection,
    deleteSegment,
    duplicateSegment,
    exportSegmentData
  } = useSegments();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showUseSegmentModal, setShowUseSegmentModal] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [activeSegment, setActiveSegment] = useState(null);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [newSegmentName, setNewSegmentName] = useState('');

  // Handle row click to navigate to segment detail
  const handleRowClick = (segment) => {
    navigate(`/segments/${segment.id}`);
  };

  // Handle dropdown menu
  const handleDropdownClick = (e, segmentId) => {
    e.stopPropagation();
    setActiveDropdown(activeDropdown === segmentId ? null : segmentId);
  };

  // Handle menu actions
  const handleMenuAction = (action, segment) => {
    setActiveSegment(segment);
    setActiveDropdown(null);
    
    switch(action) {
      case 'use':
        setShowUseSegmentModal(true);
        break;
      case 'duplicate':
        setNewSegmentName(`Copia de ${segment.name}`);
        setShowDuplicateModal(true);
        break;
      case 'export':
        setShowExportModal(true);
        break;
      case 'rename':
        setNewSegmentName(segment.name);
        setShowRenameModal(true);
        break;
      case 'delete':
        setShowDeleteModal(true);
        break;
      default:
        break;
    }
  };

  // Handle duplicate confirmation
  const confirmDuplicate = async () => {
    if (activeSegment && newSegmentName) {
      try {
        const duplicated = await duplicateSegment(activeSegment.id, newSegmentName);
        setShowDuplicateModal(false);
        setActiveSegment(null);
        setNewSegmentName('');
      } catch (error) {
        alert('Error duplicando segmento: ' + error.message);
      }
    }
  };

  // Handle export confirmation
  const confirmExport = async () => {
    if (activeSegment) {
      try {
        await exportSegmentData(activeSegment.id);
        setShowExportModal(false);
        setActiveSegment(null);
      } catch (error) {
        alert('Error exportando segmento: ' + error.message);
      }
    }
  };

  // Handle delete confirmation
  const confirmDelete = async () => {
    if (activeSegment) {
      try {
        await deleteSegment(activeSegment.id);
        setShowDeleteModal(false);
        setActiveSegment(null);
      } catch (error) {
        alert(error.message);
      }
    }
  };

  // Handle use segment actions
  const handleUseSegmentAction = (action) => {
    console.log(`Ejecutando ${action} para segmento:`, activeSegment.name);
    setShowUseSegmentModal(false);
    setActiveSegment(null);
  };

  // Handle master checkbox
  const isAllSelected = segments.length > 0 && selectedSegments.length === segments.length;
  const isIndeterminate = selectedSegments.length > 0 && selectedSegments.length < segments.length;

  const handleMasterCheckbox = () => {
    if (isAllSelected) {
      clearSelection();
    } else {
      selectAllSegments();
    }
  };

  // Format creation date
  const formatCreatedDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = () => {
      setActiveDropdown(null);
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="segments-page">
      {/* Header */}
      <div className="segments-header">
        <h1 className="text-2xl font-bold text-gray-900">Segmentos</h1>
        <Button 
          variant="primary"
          onClick={() => navigate('/segments/templates')}
        >
          Crear segmento
        </Button>
      </div>

      {/* Search */}
      <div className="segments-search">
        <div className="search-input-container">
          <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Buscar segmentos"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedSegments.length > 0 && (
        <div className="bulk-action-bar">
          <div className="flex items-center">
            <span className="text-sm text-gray-600 mr-4">
              {selectedSegments.length} segmento{selectedSegments.length > 1 ? 's' : ''} seleccionado{selectedSegments.length > 1 ? 's' : ''}
            </span>
            <Button variant="ghost" size="sm" onClick={clearSelection}>
              Limpiar selección
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="segments-table">
        {segments.length === 0 ? (
          <div className="empty-state">
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl text-gray-400">📊</span>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No hay segmentos</h3>
              <p className="text-gray-600 mb-4">Comienza creando tu primer segmento de clientes</p>
              <Button 
                variant="primary"
                onClick={() => navigate('/segments/templates')}
              >
                Crear primer segmento
              </Button>
            </div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th className="w-12">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    ref={checkbox => {
                      if (checkbox) checkbox.indeterminate = isIndeterminate;
                    }}
                    onChange={handleMasterCheckbox}
                  />
                </th>
                <th>NOMBRE</th>
                <th>% DE CLIENTES</th>
                <th>ÚLTIMA ACTIVIDAD</th>
                <th className="w-16"></th>
              </tr>
            </thead>
            <tbody>
              {segments.map((segment) => (
                <tr 
                  key={segment.id}
                  className="segment-row"
                  onClick={() => handleRowClick(segment)}
                >
                  <td onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selectedSegments.includes(segment.id)}
                      onChange={() => toggleSegmentSelection(segment.id)}
                    />
                  </td>
                  <td>
                    <div>
                      <div className="segment-name-container">
                        <span className="segment-name-text" style={{ color: '#333333' }}>
                          {segment.name}
                        </span>
                      </div>
                      {segment.type && (
                        <div className="mt-1">
                          <Badge 
                            variant={segment.type === 'automatic' ? 'success' : 'neutral'}
                            size="sm"
                          >
                            {segment.type === 'automatic' ? 'Automático' : 'Manual'}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className="segment-percentage">
                      {segment.percentage}%
                    </span>
                  </td>
                  <td>
                    <span className="text-sm text-gray-600">
                      Creado el {formatCreatedDate(segment.createdAt)}
                    </span>
                  </td>
                  <td onClick={(e) => e.stopPropagation()} className="relative">
                    <button
                      onClick={(e) => handleDropdownClick(e, segment.id)}
                      className="p-2 hover:bg-gray-100 rounded"
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M8 12a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM8 8.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM8 5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/>
                      </svg>
                    </button>
                    
                    {activeDropdown === segment.id && (
                      <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                        <div className="py-1">
                          <button
                            onClick={() => handleMenuAction('use', segment)}
                            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center"
                          >
                            <span className="mr-2">⊕</span>
                            Usar segmento
                          </button>
                          <button
                            onClick={() => handleMenuAction('duplicate', segment)}
                            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center"
                          >
                            <span className="mr-2">📋</span>
                            Duplicar
                          </button>
                          <button
                            onClick={() => handleMenuAction('export', segment)}
                            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center"
                          >
                            <span className="mr-2">↑</span>
                            Exportar
                          </button>
                          <button
                            onClick={() => handleMenuAction('rename', segment)}
                            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center"
                          >
                            <span className="mr-2">✏️</span>
                            Cambiar nombre
                          </button>
                          <button
                            onClick={() => handleMenuAction('delete', segment)}
                            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center text-red-600"
                          >
                            <span className="mr-2">🗑️</span>
                            Eliminar
                          </button>
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer */}
      <div className="segments-footer">
        <a 
          href="#" 
          className="text-sm text-blue-600 hover:text-blue-700"
          onClick={(e) => {
            e.preventDefault();
            alert('Más información sobre segmentos: Los segmentos permiten agrupar clientes automáticamente basándose en criterios específicos para campañas de marketing dirigidas.');
          }}
        >
          Más información sobre segmentos
        </a>
      </div>

      {/* Use Segment Modal */}
      {showUseSegmentModal && (
        <Modal
          isOpen={showUseSegmentModal}
          onClose={() => setShowUseSegmentModal(false)}
          title={`Usar el segmento ${activeSegment?.name}`}
          size="lg"
        >
          <div className="space-y-4">
            <div className="space-y-4">
              <div 
                className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer flex items-center"
                onClick={() => handleUseSegmentAction('email')}
              >
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
                  <span className="text-2xl">📧</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">Email</h3>
                  <p className="text-sm text-gray-600">
                    Envía un correo electrónico a los clientes para compartir promociones y actualizaciones.
                  </p>
                </div>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
              
              <div 
                className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer flex items-center"
                onClick={() => handleUseSegmentAction('discount')}
              >
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                  <span className="text-2xl">🎯</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">Descuentos</h3>
                  <p className="text-sm text-gray-600">
                    Ofrece un descuento a los clientes del segmento.
                  </p>
                </div>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Duplicate Modal */}
      {showDuplicateModal && (
        <Modal
          isOpen={showDuplicateModal}
          onClose={() => setShowDuplicateModal(false)}
          title="Duplicar segmento"
        >
          <div className="space-y-4">
            <p>Al duplicar este segmento, se creará y guardará un segmento nuevo.</p>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre del segmento
              </label>
              <input
                type="text"
                value={newSegmentName}
                onChange={(e) => setNewSegmentName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Nombre del segmento duplicado"
              />
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button 
                variant="secondary"
                onClick={() => setShowDuplicateModal(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button 
                variant="primary"
                onClick={confirmDuplicate}
                className="flex-1"
                disabled={!newSegmentName.trim()}
              >
                Duplicar segmento
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Export Modal */}
      {showExportModal && (
        <Modal
          isOpen={showExportModal}
          onClose={() => setShowExportModal(false)}
          title="Exportar clientes"
        >
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Clientes seleccionados</h4>
              <div className="flex items-center">
                <input
                  type="radio"
                  id="all-customers"
                  name="customers-export"
                  defaultChecked
                  className="mr-2"
                />
                <label htmlFor="all-customers">Todos los clientes</label>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Campos incluidos</h4>
              <p className="text-sm text-gray-600 mb-3">
                De forma predeterminada, todas las exportaciones incluyen: nombre completo, identificación,
                dirección, correo electrónico, número de teléfono, empresa, consentimiento de marketing,
                pedidos, exenciones de impuestos.
              </p>
              
              <div className="space-y-2">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="customer-tags"
                    defaultChecked
                    className="mr-2"
                  />
                  <label htmlFor="customer-tags" className="text-sm">Etiquetas de cliente</label>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="customer-metafields"
                    defaultChecked
                    className="mr-2"
                  />
                  <label htmlFor="customer-metafields" className="text-sm">Metacampos de cliente</label>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Formato de archivo</h4>
              <div className="space-y-2">
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="csv-excel"
                    name="format"
                    defaultChecked
                    className="mr-2"
                  />
                  <label htmlFor="csv-excel" className="text-sm">
                    CSV para Excel, Numbers u otros programas de hojas de cálculo
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="csv-plain"
                    name="format"
                    className="mr-2"
                  />
                  <label htmlFor="csv-plain" className="text-sm">Archivo CSV sin formato</label>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 pt-4">
              <Button 
                variant="secondary"
                onClick={() => setShowExportModal(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button 
                variant="primary"
                onClick={confirmExport}
                className="flex-1"
              >
                Exportar clientes
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Eliminar segmento"
        >
          <div className="space-y-4">
            <p>
              ¿Estás seguro que quieres eliminar el segmento <strong>{activeSegment?.name}</strong>?
            </p>
            <p className="text-sm text-gray-600">
              Esta acción no se puede deshacer. El segmento será eliminado permanentemente.
            </p>
            
            <div className="flex gap-3 pt-4">
              <Button 
                variant="secondary"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button 
                variant="destructive"
                onClick={confirmDelete}
                className="flex-1"
              >
                Eliminar segmento
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6">
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-3"></div>
              <span>Procesando...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SegmentsList;
