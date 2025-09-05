// Página CustomerList - Lista principal de clientes
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useScenario } from '../hooks/useScenario';
import { useColumnVisibility } from '../hooks/useColumnVisibility';
import useTagManagement from '../hooks/useTagManagement';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Card from '../components/ui/Card';
import ColumnCustomizer from '../components/customer/ColumnCustomizer';
import BulkEditTable from '../components/customer/BulkEditTable';
import BulkTagModal from '../components/customer/BulkTagModal';
import AddToSegmentModal from '../components/customer/AddToSegmentModal';
import CommunicationModal from '../components/customer/CommunicationModal';
import BulkActionBar from '../components/customer/BulkActionBar';
import ImportModal from '../components/modals/ImportModal';
import ExportModal from '../components/modals/ExportModal';
import useSelection from '../hooks/useSelection';
import { mockSegments } from '../data/mockCustomers';

import useCustomerListLogic from '../hooks/useCustomerListLogic';
import { formatCurrency, formatFullName, formatRelativeDate } from '../utils/formatters';

const CustomerList = () => {
  const navigate = useNavigate();
  const { getFilteredCustomers, shouldShowEmptyState } = useScenario();
  const { 
    getVisibleColumnsConfig, 
    allColumns, 
    visibleColumns, 
    toggleColumn, 
    resetToDefault 
  } = useColumnVisibility();
  
  const customers = getFilteredCustomers();
  const { allTags, applyBulkTagChanges } = useTagManagement(customers);
  
  // Hook para manejo de filtros y ordenamiento estilo Shopify
  const {
    sortBy,
    sortOptions,
    handleSortChange,
    searchTerm,
    setSearchTerm,
    processCustomers
  } = useCustomerListLogic();
  
  // Procesar clientes con filtros y ordenamiento ANTES de usar en useSelection
  const filteredCustomers = processCustomers(customers);
  
  // Ahora sí podemos usar useSelection con filteredCustomers
  const {
    selectedItems: selectedCustomers,
    selectedCount,
    selectedRows,
    setSelectedRows,
    deselectAll
  } = useSelection(filteredCustomers);
  
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isColumnCustomizerOpen, setIsColumnCustomizerOpen] = useState(false);
  const [showBulkEdit, setShowBulkEdit] = useState(false);
  const [bulkTagModal, setBulkTagModal] = useState({ isOpen: false, type: 'add' });
  const [addToSegmentModal, setAddToSegmentModal] = useState({ isOpen: false });
  const [communicationModal, setCommunicationModal] = useState({ isOpen: false });
  


  // Estado vacío
  if (shouldShowEmptyState()) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <div className="mb-6">
          <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl text-gray-400">👥</span>
          </div>
          <h2 className="heading-1 text-primary mb-2">Aún no tienes clientes</h2>
          <p className="body-1 text-secondary">
            Administra la información de tus clientes, revisa su historial de pedidos, etc.
          </p>
        </div>
        
        <Button variant="primary" size="lg" onClick={handleCreateCustomer}>
          Crear cliente
        </Button>
      </div>
    );
  }

  // Si estamos en modo edición masiva, mostrar BulkEditTable
  if (showBulkEdit) {
    return (
      <BulkEditTable
        customers={selectedCustomers}
        onSave={(updates) => {
          console.log('Guardando edición masiva:', updates);
          setShowBulkEdit(false);
          deselectAll();
        }}
        onCancel={() => {
          setShowBulkEdit(false);
          deselectAll();
        }}
      />
    );
  }

  // Configuración de columnas dinámica
  const columns = getVisibleColumnsConfig();

  const handleCustomerClick = (customer) => {
    navigate(`/customer/${customer.id}`);
  };

  const handleImportCustomers = () => {
    setIsImportModalOpen(true);
  };

  const handleExportCustomers = () => {
    setIsExportModalOpen(true);
  };

  const handleCreateCustomer = () => {
    navigate('/customer/new');
  };



  const handleBulkEdit = () => {
    if (selectedCount === 0) return;
    setShowBulkEdit(true);
  };

  const handleBulkTags = (type) => {
    console.log('handleBulkTags called with type:', type);
    setBulkTagModal({ isOpen: true, type });
  };

  const handleBulkTagSave = (changes) => {
    console.log('handleBulkTagSave called with changes:', changes);
    applyBulkTagChanges(changes, (updatedCustomers) => {
      console.log('Etiquetas actualizadas:', updatedCustomers);
      // En una app real, actualizaríamos el estado global
    });
  };

  const handleDeleteCustomers = () => {
    console.log('handleDeleteCustomers called');
    if (selectedCount === 0) return;
    const confirmed = window.confirm(
      `¿Estás seguro de que quieres eliminar ${selectedCount} cliente${selectedCount !== 1 ? 's' : ''}?`
    );
    if (confirmed) {
      console.log('Eliminando clientes:', selectedRows);
      deselectAll();
    }
  };

  const handleAddToSegment = () => {
    console.log('handleAddToSegment called');
    setAddToSegmentModal({ isOpen: true });
  };

  const handleSendCommunication = () => {
    console.log('handleSendCommunication called');
    setCommunicationModal({ isOpen: true });
  };

  const handleSegmentSave = (data) => {
    console.log(`Agregando ${selectedCount} clientes al segmento:`, data);
    // Aquí iría la lógica para agregar clientes al segmento
    setAddToSegmentModal({ isOpen: false });
    deselectAll();
  };

  const handleCommunicationSend = (data) => {
    console.log(`Enviando comunicación a ${selectedCount} clientes:`, data);
    // Aquí iría la lógica para enviar la comunicación
    
    // Mostrar confirmación
    const channelsText = data.channels.map(ch => {
      if (ch === 'email') return 'Email';
      if (ch === 'whatsapp') return 'WhatsApp';
      if (ch === 'sms') return 'SMS';
      return ch;
    }).join(', ');
    
    alert(`✅ Comunicación programada vía ${channelsText} para ${selectedCount} cliente${selectedCount !== 1 ? 's' : ''}`);
    
    setCommunicationModal({ isOpen: false });
    deselectAll();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="heading-1 text-primary mb-2">Clientes</h1>
        <p className="body-1 text-secondary">
          Gestiona y administra todos tus clientes desde un solo lugar
        </p>
      </div>

      {/* Actions Bar */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" onClick={handleExportCustomers}>
              📊 Exportar
            </Button>
            <Button variant="secondary" onClick={handleImportCustomers}>
              📥 Importar
            </Button>


          </div>
          
          <Button variant="primary" onClick={handleCreateCustomer}>
            ➕ Crear cliente
          </Button>
        </div>
      </Card>

      {/* Search and Filters */}
      <Card>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-64">
            <input
              type="text"
              placeholder="Buscar por ID/Correo/Teléfono/Nombre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input w-full"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <select 
              className="form-input w-auto min-w-64"
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            
            <Button 
              variant="secondary" 
              size="sm"
              onClick={() => setIsColumnCustomizerOpen(true)}
              title="Editar columnas visibles"
            >
              ⚙️ Editar columnas
            </Button>
          </div>
        </div>
      </Card>

      {/* Bulk Actions Bar */}
      <BulkActionBar
        selectedCount={selectedCount}
        onBulkEdit={handleBulkEdit}
        onAddTags={() => handleBulkTags('add')}
        onRemoveTags={() => handleBulkTags('remove')}
        onAddToSegment={handleAddToSegment}
        onSendCommunication={handleSendCommunication}
        onDelete={handleDeleteCustomers}
        onDeselectAll={deselectAll}
      />

      <div className="body-2 text-secondary mb-4">
        Mostrando {filteredCustomers.length} de {customers.length} clientes
      </div>

      {/* Customer Table */}
      <Table
        columns={columns}
        data={filteredCustomers}
        onRowClick={handleCustomerClick}
        selectedRows={selectedRows}
        onRowSelect={setSelectedRows}
        showSelection={true}
      />

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="body-3 text-secondary">
          50 clientes por página
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" disabled>
            ← Anterior
          </Button>
          <span className="px-3 py-1 bg-primary text-white rounded text-sm">1</span>
          <Button variant="ghost" size="sm" disabled>
            Siguiente →
          </Button>
        </div>
      </div>

      {/* Export Modal - Shopify Style */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        selectedCount={selectedCount}
      />

      {/* Import Modal - Shopify Style */}
      <ImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />
      
      {/* Column Customizer Modal */}
      <ColumnCustomizer 
        isOpen={isColumnCustomizerOpen}
        onClose={() => setIsColumnCustomizerOpen(false)}
        allColumns={allColumns}
        visibleColumns={visibleColumns}
        onToggleColumn={toggleColumn}
        onResetToDefault={resetToDefault}
      />

      {/* Bulk Tag Modal */}
      <BulkTagModal
        isOpen={bulkTagModal.isOpen}
        onClose={() => setBulkTagModal({ isOpen: false, type: 'add' })}
        type={bulkTagModal.type}
        selectedCustomers={selectedCustomers}
        allTags={allTags}
        onSave={handleBulkTagSave}
      />

      {/* Add to Segment Modal */}
      <AddToSegmentModal
        isOpen={addToSegmentModal.isOpen}
        onClose={() => setAddToSegmentModal({ isOpen: false })}
        selectedCustomers={selectedCustomers}
        availableSegments={mockSegments}
        onSave={handleSegmentSave}
      />

      {/* Communication Modal */}
      <CommunicationModal
        isOpen={communicationModal.isOpen}
        onClose={() => setCommunicationModal({ isOpen: false })}
        selectedCustomers={selectedCustomers}
        onSend={handleCommunicationSend}
      />
    </div>
  );
};

export default CustomerList;