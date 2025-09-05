import React, { useState } from 'react';
import Modal from '../../ui/Modal';
import Button from '../../ui/Button';
import Badge from '../../ui/Badge';

/**
 * Wizard para resolver bloqueos de cuentas B2B
 * Maneja la consolidación de configuraciones empresariales
 */
const B2BWizard = ({ isOpen, onClose, cluster, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [resolutionData, setResolutionData] = useState({
    action: '', // 'consolidate_b2b', 'convert_to_b2c', 'maintain_separate'
    primaryB2BProfile: null,
    transferSettings: false,
    notes: ''
  });

  // Obtener perfiles B2B
  const getB2BProfiles = () => {
    return cluster.profiles.filter(profile => profile.hasB2B);
  };

  // Obtener perfiles B2C
  const getB2CProfiles = () => {
    return cluster.profiles.filter(profile => !profile.hasB2B);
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
      type: 'b2b',
      resolution: resolutionData,
      profilesAffected: [...getB2BProfiles().map(p => p.id), ...getB2CProfiles().map(p => p.id)],
      completedAt: new Date().toISOString()
    });
  };

  // Validar si se puede continuar
  const canContinue = () => {
    switch (currentStep) {
      case 1:
        return resolutionData.action !== '';
      case 2:
        return resolutionData.action !== 'consolidate_b2b' || resolutionData.primaryB2BProfile;
      case 3:
        return true;
      default:
        return false;
    }
  };

  const b2bProfiles = getB2BProfiles();
  const b2cProfiles = getB2CProfiles();

  const steps = [
    { number: 1, title: 'Detectar Configuración', completed: currentStep > 1 },
    { number: 2, title: 'Elegir Resolución', completed: currentStep > 2 },
    { number: 3, title: 'Confirmar', completed: false }
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Resolver Configuración B2B"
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

        {/* Step 1: Detectar Configuración */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xl">🏢</span>
                <div>
                  <h3 className="font-semibold text-orange-900">
                    Configuración B2B Detectada
                  </h3>
                  <p className="text-sm text-orange-700">
                    Se encontraron perfiles con configuración empresarial que requieren resolución
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Perfiles B2B */}
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900 flex items-center gap-2">
                  <span className="text-blue-600">🏢</span>
                  Perfiles B2B ({b2bProfiles.length})
                </h4>

                {b2bProfiles.map(profile => (
                  <div key={profile.id} className="p-3 border border-blue-200 rounded-lg bg-blue-50">
                    <div className="font-medium text-gray-900">
                      {profile.name}
                    </div>
                    <div className="text-sm text-gray-600">
                      ID: {profile.id}
                    </div>
                    <div className="text-sm text-gray-600">
                      LTV: {formatCurrency(profile.ltv)} | {profile.orders} pedidos
                    </div>
                    <Badge variant="primary" size="sm" className="mt-1">
                      Cuenta Empresarial
                    </Badge>
                  </div>
                ))}
              </div>

              {/* Perfiles B2C */}
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900 flex items-center gap-2">
                  <span className="text-green-600">👤</span>
                  Perfiles B2C ({b2cProfiles.length})
                </h4>

                {b2cProfiles.map(profile => (
                  <div key={profile.id} className="p-3 border border-green-200 rounded-lg bg-green-50">
                    <div className="font-medium text-gray-900">
                      {profile.name}
                    </div>
                    <div className="text-sm text-gray-600">
                      ID: {profile.id}
                    </div>
                    <div className="text-sm text-gray-600">
                      LTV: {formatCurrency(profile.ltv)} | {profile.orders} pedidos
                    </div>
                    <Badge variant="success" size="sm" className="mt-1">
                      Cuenta Personal
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start gap-3">
                <span className="text-yellow-600 text-lg">⚠️</span>
                <div className="text-sm">
                  <div className="font-medium text-yellow-900 mb-1">
                    Consideraciones Importantes:
                  </div>
                  <ul className="text-yellow-800 space-y-1">
                    <li>• Las cuentas B2B tienen configuraciones fiscales específicas</li>
                    <li>• Pueden tener precios, descuentos y términos de pago diferentes</li>
                    <li>• Los reportes y facturación se manejan de forma separada</li>
                    <li>• Las cuentas personales y empresariales suelen requerir separación</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Elegir Resolución */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">
              ¿Cómo deseas manejar la configuración B2B?
            </h4>

            <div className="space-y-3">
              <label className="flex p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="b2b-action"
                  value="consolidate_b2b"
                  checked={resolutionData.action === 'consolidate_b2b'}
                  onChange={(e) => setResolutionData({ ...resolutionData, action: e.target.value })}
                  className="mr-3 mt-1"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">Consolidar como B2B</span>
                    {b2bProfiles.length > 0 && b2cProfiles.length > 0 && (
                      <Badge variant="warning" size="sm">Convertir B2C</Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Mantener configuración empresarial y convertir perfiles personales a B2B
                  </p>
                </div>
              </label>

              <label className="flex p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="b2b-action"
                  value="convert_to_b2c"
                  checked={resolutionData.action === 'convert_to_b2c'}
                  onChange={(e) => setResolutionData({ ...resolutionData, action: e.target.value })}
                  className="mr-3 mt-1"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">Convertir a B2C</span>
                    {b2cProfiles.length > b2bProfiles.length && (
                      <Badge variant="success" size="sm">Recomendado</Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Convertir todas las cuentas a configuración personal
                  </p>
                </div>
              </label>

              <label className="flex p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="b2b-action"
                  value="maintain_separate"
                  checked={resolutionData.action === 'maintain_separate'}
                  onChange={(e) => setResolutionData({ ...resolutionData, action: e.target.value })}
                  className="mr-3 mt-1"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Mantener Separadas</div>
                  <p className="text-sm text-gray-600 mt-1">
                    No fusionar - mantener cuentas B2B y B2C como perfiles independientes
                  </p>
                </div>
              </label>
            </div>

            {/* Selector de perfil B2B principal */}
            {resolutionData.action === 'consolidate_b2b' && b2bProfiles.length > 1 && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h5 className="font-medium text-gray-900 mb-3">
                  Selecciona el perfil B2B principal:
                </h5>
                <div className="space-y-2">
                  {b2bProfiles.map(profile => (
                    <label key={profile.id} className="flex items-center p-3 border border-gray-200 rounded cursor-pointer hover:bg-white">
                      <input
                        type="radio"
                        name="primary-b2b"
                        value={profile.id}
                        checked={resolutionData.primaryB2BProfile === profile.id}
                        onChange={(e) => setResolutionData({ 
                          ...resolutionData, 
                          primaryB2BProfile: parseInt(e.target.value) 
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
                      </div>
                    </label>
                  ))}
                </div>

                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="transfer-settings"
                      checked={resolutionData.transferSettings}
                      onChange={(e) => setResolutionData({ 
                        ...resolutionData, 
                        transferSettings: e.target.checked 
                      })}
                      className="mr-2"
                    />
                    <label htmlFor="transfer-settings" className="text-sm text-blue-800">
                      Transferir configuraciones fiscales y de precios al perfil principal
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
                {resolutionData.action === 'consolidate_b2b' && (
                  <>
                    <div>• <strong>Acción:</strong> Consolidar como cuenta B2B</div>
                    {resolutionData.primaryB2BProfile && (
                      <div>• <strong>Perfil principal:</strong> #{resolutionData.primaryB2BProfile}</div>
                    )}
                    <div>• <strong>Perfiles B2C:</strong> Se convertirán a configuración B2B</div>
                    <div>• <strong>Configuraciones:</strong> {resolutionData.transferSettings ? 'Se transferirán al perfil principal' : 'Se mantendrán separadas'}</div>
                  </>
                )}
                
                {resolutionData.action === 'convert_to_b2c' && (
                  <>
                    <div>• <strong>Acción:</strong> Convertir todo a B2C</div>
                    <div>• <strong>Perfiles B2B:</strong> Se convertirán a configuración personal</div>
                    <div>• <strong>Configuraciones empresariales:</strong> Se removerán</div>
                  </>
                )}
                
                {resolutionData.action === 'maintain_separate' && (
                  <>
                    <div>• <strong>Acción:</strong> Mantener cuentas separadas</div>
                    <div>• <strong>Razón:</strong> Preservar configuraciones B2B y B2C específicas</div>
                    <div>• <strong>Estado del cluster:</strong> Se marcará como no fusionable</div>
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

            {resolutionData.action !== 'maintain_separate' && (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <span className="text-yellow-600 text-lg">⚠️</span>
                  <div className="text-sm">
                    <div className="font-medium text-yellow-900 mb-1">
                      Recordatorio Post-Fusión:
                    </div>
                    <ul className="text-yellow-800 space-y-1">
                      <li>• Verificar configuraciones fiscales después de la fusión</li>
                      <li>• Revisar precios y descuentos aplicables</li>
                      <li>• Confirmar términos de pago apropiados</li>
                      <li>• Notificar al cliente sobre cambios en su cuenta</li>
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

export default B2BWizard;
