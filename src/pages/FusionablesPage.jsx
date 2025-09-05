// Página completa de Clientes Fusionables
import React, { useState, useEffect } from 'react';
import { 
  mockDuplicateCases, 
  duplicateStatuses, 
  detectionMethods,
  getDuplicateStats,
  mergeDuplicateCase,
  dismissDuplicateCase 
} from '../data/mockDuplicates';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';

const FusionablesPage = () => {
  const [duplicateCases, setDuplicateCases] = useState(mockDuplicateCases);
  const [selectedCase, setSelectedCase] = useState(null);
  const [showMergeModal, setShowMergeModal] = useState(false);
  const [showDismissModal, setShowDismissModal] = useState(false);
  const [filter, setFilter] = useState('pending');
  const [mergeData, setMergeData] = useState({});
  const [dismissReason, setDismissReason] = useState('');

  const stats = getDuplicateStats();
  const filteredCases = duplicateCases.filter(c => 
    filter === 'all' ? true : c.status === filter
  );

  // Formatear fecha
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Formatear moneda
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(amount);
  };

  // Manejar fusión de clientes
  const handleMergeCustomers = () => {
    if (!selectedCase) return;
    
    mergeDuplicateCase(selectedCase.id, mergeData);
    setDuplicateCases([...mockDuplicateCases]);
    setShowMergeModal(false);
    setSelectedCase(null);
    setMergeData({});
  };

  // Manejar descarte de caso
  const handleDismissCase = () => {
    if (!selectedCase || !dismissReason) return;
    
    dismissDuplicateCase(selectedCase.id, dismissReason);
    setDuplicateCases([...mockDuplicateCases]);
    setShowDismissModal(false);
    setSelectedCase(null);
    setDismissReason('');
  };

  // Componente de tarjeta de cliente - DISEÑO ESPECÍFICO DE LA IMAGEN
  const CustomerCard = ({ customer, isPrimary = false, matchingFields = [] }) => {
    const cardBgColor = isPrimary ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-200';
    
    return (
      <div className={`border rounded-lg p-6 ${cardBgColor}`}>
        {/* Header del cliente */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <h4 className="text-lg font-semibold text-gray-900">
              {customer.name} {customer.lastName}
              {isPrimary && <span className="ml-2 text-sm text-blue-600 font-medium">Principal</span>}
            </h4>
            <p className="text-sm text-gray-600">ID: {customer.id}</p>
          </div>
          <div className="text-right text-sm text-gray-600">
            <div>Creado: {formatDate(customer.createdAt)}</div>
            <div>Última compra: {formatDate(customer.lastOrderDate)}</div>
          </div>
        </div>

        {/* Información del cliente */}
        <div className="space-y-3">
          <div className={`p-2 rounded ${matchingFields.includes('email') ? 'bg-green-100 border border-green-300' : ''}`}>
            <strong className="text-sm">Email:</strong> <span className="text-sm">{customer.email}</span>
          </div>
          
          <div className={`p-2 rounded ${matchingFields.includes('phone') ? 'bg-green-100 border border-green-300' : ''}`}>
            <strong className="text-sm">Teléfono:</strong> <span className="text-sm">{customer.phone}</span>
          </div>
          
          <div className={`p-2 rounded ${matchingFields.includes('address') || matchingFields.includes('address_similarity') ? 'bg-green-100 border border-green-300' : ''}`}>
            <strong className="text-sm">Dirección:</strong> <span className="text-sm">{customer.addresses[0].street}, {customer.addresses[0].city}</span>
          </div>
        </div>

        {/* Métricas del cliente */}
        <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-200">
          <div>
            <div className="text-sm"><strong>Total gastado:</strong> {formatCurrency(customer.totalSpent)}</div>
            <div className="text-sm"><strong>Pedidos:</strong> {customer.orderCount}</div>
          </div>
          <div>
            <div className="text-sm"><strong>Puntos:</strong> {customer.loyaltyPoints}</div>
            <div className="text-sm"><strong>Origen:</strong> {customer.origin}</div>
          </div>
        </div>

        {/* Tags */}
        {customer.tags && customer.tags.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex flex-wrap gap-2">
              {customer.tags.map((tag, index) => (
                <Badge key={index} variant="neutral" size="sm">{tag}</Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Clientes Fusionables</h1>
            <p className="text-gray-600 mt-1">Revisa y fusiona clientes duplicados detectados automáticamente</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">{stats.total}</div>
            <div className="text-sm text-gray-600">Total de casos</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">{stats.pending}</div>
            <div className="text-sm text-gray-600">Pendientes</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">{stats.highConfidence}</div>
            <div className="text-sm text-gray-600">Alta confianza</div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-6 text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">{stats.merged}</div>
            <div className="text-sm text-gray-600">Fusionados</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6">
          <Button 
            variant={filter === 'pending' ? 'primary' : 'ghost'}
            onClick={() => setFilter('pending')}
          >
            Pendientes ({stats.pending})
          </Button>
          <Button 
            variant={filter === 'merged' ? 'primary' : 'ghost'}
            onClick={() => setFilter('merged')}
          >
            Fusionados ({stats.merged})
          </Button>
          <Button 
            variant={filter === 'dismissed' ? 'primary' : 'ghost'}
            onClick={() => setFilter('dismissed')}
          >
            Descartados ({stats.dismissed})
          </Button>
          <Button 
            variant={filter === 'all' ? 'primary' : 'ghost'}
            onClick={() => setFilter('all')}
          >
            Todos ({stats.total})
          </Button>
        </div>
      </div>

      {/* Cases List */}
      <div className="space-y-8">
        {filteredCases.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl text-gray-400">👥</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No hay casos {filter === 'all' ? '' : duplicateStatuses[filter].toLowerCase()}
            </h3>
            <p className="text-gray-600">
              {filter === 'pending' 
                ? 'No hay duplicados pendientes de revisión'
                : `No hay casos ${duplicateStatuses[filter].toLowerCase()}`
              }
            </p>
          </div>
        ) : (
          filteredCases.map((duplicateCase) => (
            <div key={duplicateCase.id} className="bg-white border border-gray-200 rounded-lg p-6">
              {/* Case Header - EXACTO AL DISEÑO DE LA IMAGEN */}
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Caso de Duplicado #{duplicateCase.id.replace('dup_', '').padStart(3, '0')}
                  </h3>
                  <Badge variant="neutral" className="bg-gray-100 text-gray-700">
                    {duplicateCase.confidence}% confianza
                  </Badge>
                  <span className="text-sm text-gray-600">
                    Detectado por: {detectionMethods[duplicateCase.detectionMethod]}
                  </span>
                  <span className="text-sm text-gray-600">
                    {formatDate(duplicateCase.createdAt)}
                  </span>
                  <Badge variant={duplicateCase.status === 'pending' ? 'warning' : 
                               duplicateCase.status === 'merged' ? 'success' : 'neutral'}>
                    {duplicateStatuses[duplicateCase.status]}
                  </Badge>
                </div>

                {/* Botones de acción - EXACTO AL DISEÑO */}
                {duplicateCase.status === 'pending' && (
                  <div className="flex gap-3">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSelectedCase(duplicateCase);
                        setShowDismissModal(true);
                      }}
                    >
                      Descartar
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setSelectedCase(duplicateCase);
                        setShowMergeModal(true);
                      }}
                    >
                      Fusionar
                    </Button>
                  </div>
                )}
              </div>

              {/* Nota de detección */}
              {duplicateCase.notes && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="text-sm text-blue-800">
                    <strong>Nota de detección:</strong> {duplicateCase.notes}
                  </div>
                </div>
              )}

              {/* Cards de clientes - EXACTO AL DISEÑO */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <CustomerCard 
                  customer={duplicateCase.primaryCustomer} 
                  isPrimary={true}
                  matchingFields={duplicateCase.matchingFields}
                />
                <CustomerCard 
                  customer={duplicateCase.duplicateCustomer}
                  matchingFields={duplicateCase.matchingFields}
                />
              </div>

              {/* Campos coincidentes */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h5 className="font-medium text-gray-900 mb-3">Campos coincidentes:</h5>
                <div className="flex flex-wrap gap-2">
                  {duplicateCase.matchingFields.map((field, index) => (
                    <Badge key={index} variant="success" size="sm" className="bg-green-100 text-green-800">
                      {field === 'email' ? 'email' :
                       field === 'phone' ? 'address' :
                       field === 'address' ? 'business_context' :
                       field === 'name' ? 'name' :
                       field === 'address_similarity' ? 'address' :
                       field === 'name_similarity' ? 'name' :
                       field === 'business_context' ? 'business_context' :
                       field === 'email_domain' ? 'email_domain' :
                       field === 'location' ? 'location' :
                       field === 'phone_prefix' ? 'phone_prefix' :
                       field === 'business_domain' ? 'business_domain' :
                       field.replace('_', ' ')}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Merge Modal */}
      {showMergeModal && selectedCase && (
        <Modal
          isOpen={showMergeModal}
          onClose={() => setShowMergeModal(false)}
          title={`Fusionar clientes - Caso #${selectedCase.id.replace('dup_', '').padStart(3, '0')}`}
          size="xl"
        >
          <div className="space-y-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded p-4">
              <h4 className="font-medium text-yellow-800 mb-2">⚠️ Proceso de Fusión</h4>
              <p className="text-yellow-700 text-sm">
                Al fusionar estos clientes, se combinará toda la información del cliente duplicado 
                con el cliente principal. Esta acción no se puede deshacer.
              </p>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-3">Resultado después de la fusión:</h4>
              <div className="bg-green-50 border border-green-200 rounded p-4">
                <ul className="text-sm text-green-800 space-y-1">
                  <li>• Se mantendrá el ID del cliente principal: <strong>{selectedCase.primaryCustomer.id}</strong></li>
                  <li>• Total gastado combinado: <strong>
                    {formatCurrency(selectedCase.primaryCustomer.totalSpent + selectedCase.duplicateCustomer.totalSpent)}
                  </strong></li>
                  <li>• Pedidos totales: <strong>
                    {selectedCase.primaryCustomer.orderCount + selectedCase.duplicateCustomer.orderCount}
                  </strong></li>
                  <li>• Puntos de lealtad combinados: <strong>
                    {selectedCase.primaryCustomer.loyaltyPoints + selectedCase.duplicateCustomer.loyaltyPoints}
                  </strong></li>
                  <li>• Store credit combinado: <strong>
                    {formatCurrency(selectedCase.primaryCustomer.storeCredit + selectedCase.duplicateCustomer.storeCredit)}
                  </strong></li>
                  <li>• Tags combinados de ambos clientes</li>
                  <li>• Historial de pedidos completo</li>
                </ul>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notas de la fusión (opcional)
              </label>
              <textarea
                value={mergeData.notes || ''}
                onChange={(e) => setMergeData({ ...mergeData, notes: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md"
                rows={3}
                placeholder="Agregar notas sobre esta fusión..."
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button 
                variant="secondary"
                onClick={() => setShowMergeModal(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button 
                variant="primary"
                onClick={handleMergeCustomers}
                className="flex-1"
              >
                Confirmar Fusión
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Dismiss Modal */}
      {showDismissModal && selectedCase && (
        <Modal
          isOpen={showDismissModal}
          onClose={() => setShowDismissModal(false)}
          title={`Descartar caso - #${selectedCase.id.replace('dup_', '').padStart(3, '0')}`}
        >
          <div className="space-y-4">
            <p className="text-gray-700">
              ¿Por qué quieres descartar este caso de duplicado?
            </p>

            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="dismiss-reason"
                  value="not_duplicate"
                  checked={dismissReason === 'not_duplicate'}
                  onChange={(e) => setDismissReason(e.target.value)}
                  className="mr-2"
                />
                <span>No son clientes duplicados</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="dismiss-reason"
                  value="different_people"
                  checked={dismissReason === 'different_people'}
                  onChange={(e) => setDismissReason(e.target.value)}
                  className="mr-2"
                />
                <span>Son personas diferentes</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="dismiss-reason"
                  value="family_members"
                  checked={dismissReason === 'family_members'}
                  onChange={(e) => setDismissReason(e.target.value)}
                  className="mr-2"
                />
                <span>Son familiares que comparten información</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="dismiss-reason"
                  value="business_personal"
                  checked={dismissReason === 'business_personal'}
                  onChange={(e) => setDismissReason(e.target.value)}
                  className="mr-2"
                />
                <span>Cuentas personal y empresarial de la misma persona</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="dismiss-reason"
                  value="other"
                  checked={dismissReason === 'other'}
                  onChange={(e) => setDismissReason(e.target.value)}
                  className="mr-2"
                />
                <span>Otra razón</span>
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <Button 
                variant="secondary"
                onClick={() => setShowDismissModal(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button 
                variant="destructive"
                onClick={handleDismissCase}
                className="flex-1"
                disabled={!dismissReason}
              >
                Descartar caso
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default FusionablesPage;