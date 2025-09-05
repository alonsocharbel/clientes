import React, { useState } from 'react';
import Modal from '../../ui/Modal';
import Button from '../../ui/Button';
import Badge from '../../ui/Badge';

/**
 * Wizard para resolver bloqueos de Store Credit
 * Maneja la consolidación de créditos en tienda entre perfiles
 */
const StoreCreditWizard = ({ isOpen, onClose, cluster, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [resolutionData, setResolutionData] = useState({
    action: '', // 'consolidate', 'maintain_separate', 'transfer'
    targetProfile: null,
    notes: ''
  });

  // Obtener perfiles con store credit
  const getProfilesWithCredit = () => {
    return cluster.profiles.filter(profile => 
      profile.hasStoreCredit || (profile.storeCredit && profile.storeCredit > 0)
    );
  };

  // Calcular total de store credit
  const getTotalCredit = () => {
    return cluster.profiles.reduce((total, profile) => 
      total + (profile.storeCredit || 0), 0
    );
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
      type: 'store_credit',
      resolution: resolutionData,
      profilesAffected: getProfilesWithCredit().map(p => p.id),
      totalAmount: getTotalCredit(),
      completedAt: new Date().toISOString()
    });
  };

  // Validar si se puede continuar
  const canContinue = () => {
    switch (currentStep) {
      case 1:
        return resolutionData.action !== '';
      case 2:
        return resolutionData.action !== 'transfer' || resolutionData.targetProfile;
      case 3:
        return true;
      default:
        return false;
    }
  };

  const profilesWithCredit = getProfilesWithCredit();
  const totalCredit = getTotalCredit();

  const steps = [
    { number: 1, title: 'Detectar Créditos', completed: currentStep > 1 },
    { number: 2, title: 'Elegir Resolución', completed: currentStep > 2 },
    { number: 3, title: 'Confirmar', completed: false }
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Resolver Store Credit"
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

        {/* Step 1: Detectar Créditos */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xl">💳</span>
                <div>
                  <h3 className="font-semibold text-orange-900">
                    Store Credit Detectado
                  </h3>
                  <p className="text-sm text-orange-700">
                    Se encontraron créditos en tienda que requieren resolución
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">
                Perfiles con Store Credit:
              </h4>

              {profilesWithCredit.map(profile => (
                <div key={profile.id} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">
                        {profile.name}
                      </div>
                      <div className="text-sm text-gray-600">
                        ID: {profile.id}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-green-700">
                        {formatCurrency(profile.storeCredit || 0)}
                      </div>
                      <div className="text-xs text-gray-500">
                        Store Credit
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-blue-900">
                    Total Store Credit:
                  </span>
                  <span className="font-bold text-blue-900 text-lg">
                    {formatCurrency(totalCredit)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Elegir Resolución */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">
              ¿Cómo deseas manejar el Store Credit?
            </h4>

            <div className="space-y-3">
              <label className="flex p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="credit-action"
                  value="consolidate"
                  checked={resolutionData.action === 'consolidate'}
                  onChange={(e) => setResolutionData({ ...resolutionData, action: e.target.value })}
                  className="mr-3 mt-1"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">Consolidar Todo</span>
                    <Badge variant="success" size="sm">Recomendado</Badge>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Sumar todo el store credit ({formatCurrency(totalCredit)}) al perfil principal
                  </p>
                </div>
              </label>

              <label className="flex p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="credit-action"
                  value="maintain_separate"
                  checked={resolutionData.action === 'maintain_separate'}
                  onChange={(e) => setResolutionData({ ...resolutionData, action: e.target.value })}
                  className="mr-3 mt-1"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Mantener Separado</div>
                  <p className="text-sm text-gray-600 mt-1">
                    No fusionar estos perfiles debido al store credit
                  </p>
                </div>
              </label>

              <label className="flex p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="credit-action"
                  value="transfer"
                  checked={resolutionData.action === 'transfer'}
                  onChange={(e) => setResolutionData({ ...resolutionData, action: e.target.value })}
                  className="mr-3 mt-1"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Transferir a Perfil Específico</div>
                  <p className="text-sm text-gray-600 mt-1">
                    Elegir manualmente qué perfil conservará el crédito
                  </p>
                </div>
              </label>
            </div>

            {/* Selector de perfil para transferencia */}
            {resolutionData.action === 'transfer' && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h5 className="font-medium text-gray-900 mb-3">
                  Selecciona el perfil destino:
                </h5>
                <div className="space-y-2">
                  {cluster.profiles.map(profile => (
                    <label key={profile.id} className="flex items-center p-3 border border-gray-200 rounded cursor-pointer hover:bg-white">
                      <input
                        type="radio"
                        name="target-profile"
                        value={profile.id}
                        checked={resolutionData.targetProfile === profile.id}
                        onChange={(e) => setResolutionData({ 
                          ...resolutionData, 
                          targetProfile: parseInt(e.target.value) 
                        })}
                        className="mr-3"
                      />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">
                          {profile.name}
                        </div>
                        <div className="text-sm text-gray-600">
                          ID: {profile.id} | LTV: {formatCurrency(profile.ltv)}
                        </div>
                      </div>
                    </label>
                  ))}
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
                    <div>• <strong>Acción:</strong> Consolidar todo el store credit</div>
                    <div>• <strong>Monto total:</strong> {formatCurrency(totalCredit)}</div>
                    <div>• <strong>Destino:</strong> Perfil principal del cluster</div>
                  </>
                )}
                
                {resolutionData.action === 'maintain_separate' && (
                  <>
                    <div>• <strong>Acción:</strong> Mantener perfiles separados</div>
                    <div>• <strong>Razón:</strong> Conservar store credit individual</div>
                    <div>• <strong>Estado del cluster:</strong> Se marcará como no fusionable</div>
                  </>
                )}
                
                {resolutionData.action === 'transfer' && (
                  <>
                    <div>• <strong>Acción:</strong> Transferir a perfil específico</div>
                    <div>• <strong>Monto total:</strong> {formatCurrency(totalCredit)}</div>
                    <div>• <strong>Perfil destino:</strong> #{resolutionData.targetProfile}</div>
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

export default StoreCreditWizard;
