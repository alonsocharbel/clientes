import React, { useState } from 'react';
import Modal from '../../ui/Modal';
import Button from '../../ui/Button';
import Badge from '../../ui/Badge';

/**
 * Wizard para resolver bloqueos de Suscripciones
 * Maneja la consolidación de suscripciones activas entre perfiles
 */
const SubscriptionWizard = ({ isOpen, onClose, cluster, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [resolutionData, setResolutionData] = useState({
    action: '', // 'consolidate', 'maintain_active', 'cancel_duplicates'
    keepSubscription: null,
    cancelOthers: false,
    notes: ''
  });

  // Obtener perfiles con suscripciones
  const getProfilesWithSubscriptions = () => {
    return cluster.profiles.filter(profile => profile.hasSubscription);
  };

  // Formatear moneda
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Manejar siguiente paso
  const handleNextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  // Manejar paso anterior
  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Completar wizard
  const handleComplete = () => {
    onComplete({
      type: 'subscription',
      resolution: resolutionData,
      profilesAffected: getProfilesWithSubscriptions().map(p => p.id),
      completedAt: new Date().toISOString()
    });
  };

  // Validar si se puede continuar
  const canContinue = () => {
    switch (currentStep) {
      case 1:
        return resolutionData.action !== '';
      case 2:
        return resolutionData.action !== 'consolidate' || resolutionData.keepSubscription;
      case 3:
        return true;
      default:
        return false;
    }
  };

  const profilesWithSubscriptions = getProfilesWithSubscriptions();

  const steps = [
    { number: 1, title: 'Detectar Suscripciones', completed: currentStep > 1 },
    { number: 2, title: 'Elegir Resolución', completed: currentStep > 2 },
    { number: 3, title: 'Confirmar', completed: false }
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Resolver Suscripciones"
      size="lg"
    >
      <div className="space-y-6">
        {/* Progress Steps */}
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step.number === currentStep 
                  ? 'bg-blue-600 text-white' 
                  : step.completed 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-300 text-gray-600'
              }`}>
                {step.completed ? '✓' : step.number}
              </div>
              <span className={`ml-2 text-sm ${
                step.number === currentStep ? 'font-medium text-gray-900' : 'text-gray-600'
              }`}>
                {step.title}
              </span>
              {index < steps.length - 1 && (
                <div className="w-16 h-px bg-gray-300 mx-4"></div>
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Detectar Suscripciones */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xl">🔄</span>
                <div>
                  <h3 className="font-semibold text-orange-900">
                    Suscripciones Activas Detectadas
                  </h3>
                  <p className="text-sm text-orange-700">
                    Se encontraron suscripciones activas que requieren resolución
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">
                Perfiles con Suscripciones Activas:
              </h4>

              {profilesWithSubscriptions.map(profile => (
                <div key={profile.id} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">
                        {profile.name}
                      </div>
                      <div className="text-sm text-gray-600">
                        ID: {profile.id}
                      </div>
                      <div className="text-sm text-gray-600">
                        LTV: {formatCurrency(profile.ltv)}
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="success" className="mb-1">
                        Suscripción Activa
                      </Badge>
                      <div className="text-xs text-gray-500">
                        {profile.orders} pedidos
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <span className="text-yellow-600 text-lg">⚠️</span>
                  <div className="text-sm">
                    <div className="font-medium text-yellow-900 mb-1">
                      Importante:
                    </div>
                    <p className="text-yellow-800">
                      Las suscripciones activas pueden tener configuraciones específicas,
                      productos únicos, y cronogramas de facturación que no deben duplicarse.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Elegir Resolución */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">
              ¿Cómo deseas manejar las suscripciones?
            </h4>

            <div className="space-y-3">
              <label className="flex p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="subscription-action"
                  value="consolidate"
                  checked={resolutionData.action === 'consolidate'}
                  onChange={(e) => setResolutionData({ ...resolutionData, action: e.target.value })}
                  className="mr-3 mt-1"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">Consolidar Suscripciones</span>
                    <Badge variant="success" size="sm">Recomendado</Badge>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Mantener una suscripción activa y cancelar las demás para evitar duplicados
                  </p>
                </div>
              </label>

              <label className="flex p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="subscription-action"
                  value="maintain_active"
                  checked={resolutionData.action === 'maintain_active'}
                  onChange={(e) => setResolutionData({ ...resolutionData, action: e.target.value })}
                  className="mr-3 mt-1"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Mantener Todas Activas</div>
                  <p className="text-sm text-gray-600 mt-1">
                    No fusionar estos perfiles - mantener suscripciones separadas
                  </p>
                </div>
              </label>

              <label className="flex p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="subscription-action"
                  value="manual_review"
                  checked={resolutionData.action === 'manual_review'}
                  onChange={(e) => setResolutionData({ ...resolutionData, action: e.target.value })}
                  className="mr-3 mt-1"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Revisión Manual</div>
                  <p className="text-sm text-gray-600 mt-1">
                    Marcar para revisión manual por el equipo de suscripciones
                  </p>
                </div>
              </label>
            </div>

            {/* Selector de suscripción a mantener */}
            {resolutionData.action === 'consolidate' && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h5 className="font-medium text-gray-900 mb-3">
                  Selecciona la suscripción a mantener:
                </h5>
                <div className="space-y-2">
                  {profilesWithSubscriptions.map(profile => (
                    <label key={profile.id} className="flex items-center p-3 border border-gray-200 rounded cursor-pointer hover:bg-white">
                      <input
                        type="radio"
                        name="keep-subscription"
                        value={profile.id}
                        checked={resolutionData.keepSubscription === profile.id}
                        onChange={(e) => setResolutionData({ 
                          ...resolutionData, 
                          keepSubscription: parseInt(e.target.value) 
                        })}
                        className="mr-3"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">
                          {profile.name}
                        </div>
                        <div className="text-sm text-gray-600">
                          ID: {profile.id} | LTV: {formatCurrency(profile.ltv)} | {profile.orders} pedidos
                        </div>
                        <div className="text-xs text-green-600 mt-1">
                          Suscripción activa
                        </div>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="cancel-others"
                      checked={resolutionData.cancelOthers}
                      onChange={(e) => setResolutionData({ 
                        ...resolutionData, 
                        cancelOthers: e.target.checked 
                      })}
                      className="mr-2"
                    />
                    <label htmlFor="cancel-others" className="text-sm text-blue-800">
                      Cancelar automáticamente las otras suscripciones
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Confirmar */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">
              Confirmar Resolución
            </h4>

            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h5 className="font-medium text-green-900 mb-2">
                Resumen de la Resolución:
              </h5>
              
              <div className="space-y-2 text-sm text-green-800">
                {resolutionData.action === 'consolidate' && (
                  <>
                    <div>• <strong>Acción:</strong> Consolidar suscripciones</div>
                    <div>• <strong>Suscripción principal:</strong> Perfil #{resolutionData.keepSubscription}</div>
                    <div>• <strong>Otras suscripciones:</strong> {resolutionData.cancelOthers ? 'Se cancelarán automáticamente' : 'Requieren cancelación manual'}</div>
                    <div>• <strong>Perfiles afectados:</strong> {profilesWithSubscriptions.length}</div>
                  </>
                )}
                
                {resolutionData.action === 'maintain_active' && (
                  <>
                    <div>• <strong>Acción:</strong> Mantener suscripciones separadas</div>
                    <div>• <strong>Razón:</strong> Conservar configuraciones específicas</div>
                    <div>• <strong>Estado del cluster:</strong> Se marcará como no fusionable</div>
                  </>
                )}
                
                {resolutionData.action === 'manual_review' && (
                  <>
                    <div>• <strong>Acción:</strong> Marcar para revisión manual</div>
                    <div>• <strong>Equipo asignado:</strong> Suscripciones</div>
                    <div>• <strong>Estado del cluster:</strong> Pendiente de revisión</div>
                  </>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Notas adicionales (opcional):
              </label>
              <textarea
                value={resolutionData.notes}
                onChange={(e) => setResolutionData({ ...resolutionData, notes: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md text-sm"
                rows={3}
                placeholder="Agregar notas sobre esta resolución..."
              />
            </div>

            {resolutionData.action === 'consolidate' && (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <span className="text-yellow-600 text-lg">⚠️</span>
                  <div className="text-sm">
                    <div className="font-medium text-yellow-900 mb-1">
                      Recordatorio Importante:
                    </div>
                    <ul className="text-yellow-800 space-y-1">
                      <li>• Verificar que no hay productos únicos en las suscripciones a cancelar</li>
                      <li>• Confirmar cronogramas de facturación compatibles</li>
                      <li>• Notificar al cliente sobre la consolidación</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button 
            variant="secondary"
            onClick={currentStep === 1 ? onClose : handlePrevStep}
            className="flex-1"
          >
            {currentStep === 1 ? 'Cancelar' : 'Anterior'}
          </Button>
          
          <Button 
            variant="primary"
            onClick={handleNextStep}
            disabled={!canContinue()}
            className="flex-1"
          >
            {currentStep === 3 ? 'Completar Resolución' : 'Siguiente'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default SubscriptionWizard;
