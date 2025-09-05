// Detalle de segmento individual - Muestra query, clientes y acciones
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSegments } from '../../hooks/useSegments';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Table from '../ui/Table';
import UseSegmentModal from './UseSegmentModal';

const SegmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    getSegment,
    getSegmentCustomerList,
    duplicateSegment,
    deleteSegment,
    exportSegmentData,
    sendEmailToSegment,
    createDiscountForSegment
  } = useSegments();

  const [showUseModal, setShowUseModal] = useState(false);
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const segment = getSegment(parseInt(id));
  const customers = getSegmentCustomerList(parseInt(id));

  if (!segment) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-4xl text-gray-400">❌</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Segmento no encontrado</h2>
        <p className="text-gray-600 mb-4">El segmento que buscas no existe o fue eliminado.</p>
        <Button variant="primary" onClick={() => navigate('/segments')}>
          Volver a segmentos
        </Button>
      </div>
    );
  }

  // Handle actions
  const handleDuplicate = async () => {
    try {
      const duplicated = await duplicateSegment(segment.id);
      if (duplicated) {
        navigate(`/segments/${duplicated.id}`);
      }
    } catch (error) {
      alert('Error duplicando segmento: ' + error.message);
    }
    setShowActionsMenu(false);
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const result = await exportSegmentData(segment.id, 'csv');
      if (result.success) {
        alert(`Exportación exitosa: ${result.records} registros exportados`);
      }
    } catch (error) {
      alert('Error exportando datos: ' + error.message);
    } finally {
      setIsExporting(false);
      setShowActionsMenu(false);
    }
  };

  const handleRename = () => {
    const newName = prompt('Nuevo nombre del segmento:', segment.name);
    if (newName && newName.trim() && newName !== segment.name) {
      // TODO: Implement rename functionality
      alert('Funcionalidad de renombrar será implementada próximamente');
    }
    setShowActionsMenu(false);
  };

  const handleDelete = async () => {
    if (segment.createdBy.type === 'system') {
      alert('No se pueden eliminar segmentos del sistema');
      return;
    }

    const confirmed = window.confirm(`¿Estás seguro que quieres eliminar el segmento "${segment.name}"?`);
    if (confirmed) {
      try {
        await deleteSegment(segment.id);
        navigate('/segments');
      } catch (error) {
        alert('Error eliminando segmento: ' + error.message);
      }
    }
    setShowActionsMenu(false);
  };

  // Handle use segment actions
  const handleSendEmail = async (emailData) => {
    try {
      const result = await sendEmailToSegment(segment.id, emailData);
      if (result.success) {
        alert(`Email enviado exitosamente a ${result.sent} clientes`);
      }
    } catch (error) {
      alert('Error enviando email: ' + error.message);
    }
    setShowUseModal(false);
  };

  const handleCreateDiscount = async (discountData) => {
    try {
      const result = await createDiscountForSegment(segment.id, discountData);
      if (result.success) {
        alert(`Descuento creado exitosamente: ${result.code} - ${result.estimatedImpact}`);
      }
    } catch (error) {
      alert('Error creando descuento: ' + error.message);
    }
    setShowUseModal(false);
  };

  // Format query for display
  const formatQueryForDisplay = (query) => {
    return query
      .replace(/FROM/gi, 'FROM')
      .replace(/WHERE/gi, 'WHERE')
      .replace(/SHOW/gi, 'SHOW')
      .replace(/ORDER BY/gi, 'ORDER BY')
      .replace(/AND/gi, 'AND')
      .replace(/OR/gi, 'OR');
  };

  // Table columns for customers
  const customerColumns = [
    {
      key: 'customer_name',
      header: 'Nombre del cliente',
      render: (value) => (
        <span className="font-medium text-gray-900">{value}</span>
      )
    },
    {
      key: 'email_subscription_status',
      header: 'Suscripción por correo electrónico',
      render: (value) => (
        <Badge variant={value === 'subscribed' ? 'success' : 'neutral'}>
          {value === 'subscribed' ? 'Suscrito' : value === 'no_subscription' ? 'No suscrito' : value}
        </Badge>
      )
    },
    {
      key: 'location',
      header: 'Ubicación',
      render: (value) => (
        <span className="text-sm text-gray-600">{value}</span>
      )
    },
    {
      key: 'orders',
      header: 'Pedidos',
      render: (value) => (
        <span className="font-medium">{value}</span>
      )
    },
    {
      key: 'amount_spent',
      header: 'Importe gastado',
      render: (value) => (
        <span className="font-medium">{value}</span>
      )
    },
    {
      key: 'identification',
      header: 'Identificación',
      render: (value) => (
        <span className="text-sm text-gray-500">{value}</span>
      )
    }
  ];

  return (
    <div className="segment-detail-page">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <button 
          onClick={() => navigate('/segments')}
          className="text-blue-600 hover:text-blue-700 text-sm"
        >
          ← Segmentos
        </button>
      </div>

      {/* Header */}
      <div className="segment-header">
        <div className="segment-info">
          <h1 className="text-2xl font-bold text-gray-900">{segment.name}</h1>
          <div className="segment-stats">
            <span className="text-lg font-semibold text-gray-700">
              {customers.length} clientes
            </span>
            <span className="text-gray-600">
              {segment.percentage}% de tu clientela
            </span>
          </div>
        </div>
        
        <div className="segment-actions">
          <Button 
            variant="secondary"
            onClick={handleDuplicate}
          >
            Duplicar
          </Button>
          
          <div className="relative">
            <Button 
              variant="secondary"
              onClick={() => setShowActionsMenu(!showActionsMenu)}
            >
              Más acciones
            </Button>
            
            {showActionsMenu && (
              <div className="dropdown-menu">
                <button 
                  onClick={handleExport}
                  disabled={isExporting}
                  className="dropdown-item"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  {isExporting ? 'Exportando...' : 'Exportar'}
                </button>
                
                {segment.createdBy.type === 'user' && (
                  <>
                    <button 
                      onClick={handleRename}
                      className="dropdown-item"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Renombrar
                    </button>
                    
                    <button 
                      onClick={handleDelete}
                      className="dropdown-item text-red-600 hover:text-red-700"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Eliminar
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
          
          <Button 
            variant="primary"
            onClick={() => setShowUseModal(true)}
          >
            Usar segmento
          </Button>
        </div>
      </div>

      {/* Query Preview */}
      <div className="segment-query">
        <h3 className="text-lg font-semibold mb-3">Criterios del segmento</h3>
        <div className="query-display">
          <pre className="formatted-query">
            {formatQueryForDisplay(segment.query)}
          </pre>
        </div>
        {segment.queryDescription && (
          <p className="text-sm text-gray-600 mt-2">
            {segment.queryDescription}
          </p>
        )}
      </div>

      {/* Customers Table */}
      <div className="segment-customers">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Clientes del segmento</h3>
          <Badge variant="neutral">
            {customers.length} clientes
          </Badge>
        </div>

        {customers.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl text-gray-400">👥</span>
            </div>
            <h4 className="text-lg font-medium text-gray-900 mb-2">Sin clientes</h4>
            <p className="text-gray-600">
              Este segmento no tiene clientes que cumplan los criterios actuales.
            </p>
          </div>
        ) : (
          <>
            <Table
              columns={customerColumns}
              data={customers}
              onRowClick={(customer) => {
                // TODO: Navigate to customer detail
                console.log('Navigate to customer:', customer.id);
              }}
            />
            
            <div className="table-footer">
              <span className="text-sm text-gray-600">
                Mostrando {customers.length} de {customers.length} clientes
              </span>
            </div>
          </>
        )}
      </div>

      {/* Use Segment Modal */}
      {showUseModal && (
        <UseSegmentModal
          segment={segment}
          onClose={() => setShowUseModal(false)}
          onEmail={handleSendEmail}
          onDiscount={handleCreateDiscount}
        />
      )}
    </div>
  );
};

export default SegmentDetail;