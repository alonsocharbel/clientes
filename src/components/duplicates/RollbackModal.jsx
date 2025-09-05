import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

/**
 * Modal para manejar el rollback de clusters fusionados
 * Permite revertir fusiones en un período de 48 horas
 */
const RollbackModal = ({ isOpen, onClose, cluster, onConfirm, loading }) => {
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [canRollback, setCanRollback] = useState(false);
  const [rollbackReason, setRollbackReason] = useState('');

  // Calcular tiempo restante para rollback
  useEffect(() => {
    if (!cluster?.mergedAt) return;

    const calculateTimeRemaining = () => {
      const mergedDate = new Date(cluster.mergedAt);
      const now = new Date();
      const diff = (mergedDate.getTime() + (48 * 60 * 60 * 1000)) - now.getTime();
      
      if (diff > 0) {
        setCanRollback(true);
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        setTimeRemaining({ hours, minutes });
      } else {
        setCanRollback(false);
        setTimeRemaining(null);
      }
    };

    calculateTimeRemaining();
    const interval = setInterval(calculateTimeRemaining, 60000); // Actualizar cada minuto

    return () => clearInterval(interval);
  }, [cluster?.mergedAt]);

  // Formatear moneda
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Formatear fecha
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Manejar confirmación de rollback
  const handleConfirmRollback = () => {
    if (!canRollback || !rollbackReason) return;
    onConfirm(rollbackReason);
  };

  // Obtener información de la fusión original
  const getFusionInfo = () => {
    if (!cluster) return null;

    return {
      mergedAt: cluster.mergedAt,
      profileCount: cluster.profiles?.length || 0,
      combinedLTV: cluster.combinedLTV || 0,
      mergedProfile: cluster.mergedProfile,
      resolvedData: cluster.resolvedData
    };
  };

  if (!cluster) return null;

  const fusionInfo = getFusionInfo();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Rollback Cluster #${cluster.id}`}
      size="lg"
    >
      <div className="space-y-6">
        {/* Estado del rollback */}
        <div className={`p-4 rounded-lg border ${
          canRollback 
            ? 'bg-green-50 border-green-200' 
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xl">
              {canRollback ? '✅' : '❌'}
            </span>
            <div>
              <h3 className={`font-semibold ${
                canRollback ? 'text-green-900' : 'text-red-900'
              }`}>
                {canRollback ? 'Rollback Disponible' : 'Rollback No Disponible'}
              </h3>
              <p className={`text-sm ${
                canRollback ? 'text-green-700' : 'text-red-700'
              }`}>
                {canRollback 
                  ? `Tiempo restante: ${timeRemaining?.hours || 0}h ${timeRemaining?.minutes || 0}m`
                  : 'El período de 48 horas ha expirado'
                }
              </p>
            </div>
          </div>
        </div>

        {/* Información de la fusión */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Información de la Fusión</h4>
          
          <div className="bg-gray-50 rounded p-4 space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Fusionado el:</span>
                <div className="font-medium">{formatDate(fusionInfo.mergedAt)}</div>
              </div>
              <div>
                <span className="text-gray-600">Perfiles fusionados:</span>
                <div className="font-medium">{fusionInfo.profileCount} perfiles</div>
              </div>
              <div>
                <span className="text-gray-600">LTV combinado:</span>
                <div className="font-medium text-green-700">
                  {formatCurrency(fusionInfo.combinedLTV)}
                </div>
              </div>
              <div>
                <span className="text-gray-600">Perfil principal:</span>
                <div className="font-medium">#{fusionInfo.mergedProfile}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Advertencias sobre el rollback */}
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start gap-3">
            <span className="text-yellow-600 text-lg">⚠️</span>
            <div className="text-sm">
              <div className="font-medium text-yellow-900 mb-2">
                Importante sobre el Rollback:
              </div>
              <ul className="text-yellow-800 space-y-1 text-sm">
                <li>• Se separarán todos los perfiles a su estado original</li>
                <li>• Los datos se restaurarán exactamente como estaban antes</li>
                <li>• Las métricas volveerán a sus valores individuales</li>
                <li>• Esta acción no se puede deshacer</li>
                <li>• El cluster volverá a estar disponible para fusión</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Razón del rollback */}
        {canRollback && (
          <div className="space-y-3">
            <h5 className="font-medium text-gray-900">
              Razón del Rollback <span className="text-red-500">*</span>
            </h5>
            
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="rollback-reason"
                  value="wrong_merge"
                  checked={rollbackReason === 'wrong_merge'}
                  onChange={(e) => setRollbackReason(e.target.value)}
                  className="mr-2"
                />
                <span>Fusión incorrecta - No eran el mismo cliente</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="radio"
                  name="rollback-reason"
                  value="data_loss"
                  checked={rollbackReason === 'data_loss'}
                  onChange={(e) => setRollbackReason(e.target.value)}
                  className="mr-2"
                />
                <span>Pérdida de datos importantes</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="radio"
                  name="rollback-reason"
                  value="business_requirement"
                  checked={rollbackReason === 'business_requirement'}
                  onChange={(e) => setRollbackReason(e.target.value)}
                  className="mr-2"
                />
                <span>Requerimiento de negocio - Mantener cuentas separadas</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="radio"
                  name="rollback-reason"
                  value="technical_issue"
                  checked={rollbackReason === 'technical_issue'}
                  onChange={(e) => setRollbackReason(e.target.value)}
                  className="mr-2"
                />
                <span>Problema técnico en la fusión</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="radio"
                  name="rollback-reason"
                  value="customer_request"
                  checked={rollbackReason === 'customer_request'}
                  onChange={(e) => setRollbackReason(e.target.value)}
                  className="mr-2"
                />
                <span>Solicitud del cliente</span>
              </label>
            </div>
          </div>
        )}

        {/* Vista previa del resultado */}
        {canRollback && (
          <div className="space-y-3">
            <h5 className="font-medium text-gray-900">
              Resultado después del Rollback:
            </h5>
            
            <div className="bg-blue-50 border border-blue-200 rounded p-3">
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Se crearán {fusionInfo.profileCount} perfiles separados nuevamente</li>
                <li>• Cada perfil recuperará sus métricas originales</li>
                <li>• El historial de pedidos se separará por perfil</li>
                <li>• El cluster estará disponible para revisión manual</li>
                <li>• Se registrará la acción de rollback para auditoría</li>
              </ul>
            </div>
          </div>
        )}

        {/* Acciones */}
        <div className="flex gap-3 pt-4">
          <Button 
            variant="secondary"
            onClick={onClose}
            className="flex-1"
          >
            Cancelar
          </Button>
          
          {canRollback ? (
            <Button 
              variant="destructive"
              onClick={handleConfirmRollback}
              disabled={!rollbackReason || loading}
              className="flex-1"
            >
              {loading ? 'Procesando Rollback...' : 'Confirmar Rollback'}
            </Button>
          ) : (
            <Button 
              variant="neutral"
              disabled
              className="flex-1"
            >
              Rollback No Disponible
            </Button>
          )}
        </div>

        {/* Información de contacto para casos especiales */}
        {!canRollback && (
          <div className="p-3 bg-gray-50 rounded text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <span>💬</span>
              <span>
                Si necesitas revertir esta fusión por razones críticas, 
                contacta al equipo de soporte con el ID del cluster.
              </span>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default RollbackModal;
