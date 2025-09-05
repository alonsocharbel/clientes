import React, { useState } from 'react';
import Modal from '../../ui/Modal';
import Button from '../../ui/Button';
import Badge from '../../ui/Badge';

/**
 * Wizard para resolver bloqueos de tarjetas guardadas (Vault)
 * Maneja la consolidación de métodos de pago guardados
 */
const VaultedCardsWizard = ({ isOpen, onClose, cluster, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [resolutionData, setResolutionData] = useState({
    action: '', // 'consolidate_vault', 'maintain_separate', 'remove_duplicates'
    primaryProfile: null,
    removeExpired: true,
    notes: ''
  });

  // Obtener perfiles con tarjetas guardadas
  const getProfilesWithVault = () => {
    return cluster.profiles.filter(profile => profile.hasVault);
  };

  // Simulación de tarjetas guardadas
  const getVaultedCards = (profileId) => {
    // Mock data - en implementación real vendría de la API
    const mockCards = {
      10234: [
        { id: 'card_1', type: 'visa', last4: '4242', expired: false },
        { id: 'card_2', type: 'mastercard', last4: '5555', expired: true }
      ],
      10456: [
        { id: 'card_3', type: 'amex', last4: '0005', expired: false }
      ],
      10789: [
        { id: 'card_4', type: 'visa', last4: '4242', expired: false }
      ]
    };
    return mockCards[profileId] || [];
  };

  // Formatear moneda
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Obtener icono de tarjeta
  const getCardIcon = (type) => {
    const icons = {
      visa: '💳',
      mastercard: '💳',
      amex: '💳',
      discover: '💳'
    };
    return icons[type] || '💳';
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
      type: 'vault',
      resolution: resolutionData,
      profilesAffected: getProfilesWithVault().map(p => p.id),
      completedAt: new Date().toISOString()
    });
  };

  // Validar si se puede continuar
  const canContinue = () => {
    switch (currentStep) {
      case 1:
        return resolutionData.action !== '';
      case 2:
        return resolutionData.action !== 'consolidate_vault' || resolutionData.primaryProfile;
      case 3:
        return true;
      default:
        return false;
    }
  };

  // Detectar tarjetas duplicadas
  const detectDuplicateCards = () => {
    const allCards = [];
    getProfilesWithVault().forEach(profile => {
      const cards = getVaultedCards(profile.id);
      cards.forEach(card => {
        allCards.push({ ...card, profileId: profile.id, profileName: profile.name });
      });
    });

    const duplicates = [];
    for (let i = 0; i < allCards.length; i++) {
      for (let j = i + 1; j < allCards.length; j++) {
        if (allCards[i].last4 === allCards[j].last4 && allCards[i].type === allCards[j].type) {
          duplicates.push([allCards[i], allCards[j]]);
        }
      }
    }

    return duplicates;
  };

  const profilesWithVault = getProfilesWithVault();
  const duplicateCards = detectDuplicateCards();

  const steps = [
    { number: 1, title: 'Detectar Tarjetas', completed: currentStep > 1 },
    { number: 2, title: 'Elegir Resolución', completed: currentStep > 2 },
    { number: 3, title: 'Confirmar', completed: false }
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Resolver Tarjetas Guardadas"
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

        {/* Step 1: Detectar Tarjetas */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xl">🔒</span>
                <div>
                  <h3 className="font-semibold text-orange-900">
                    Tarjetas Guardadas Detectadas
                  </h3>
                  <p className="text-sm text-orange-700">
                    Se encontraron tarjetas guardadas en el vault que requieren resolución
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">
                Perfiles con Tarjetas Guardadas:
              </h4>

              {profilesWithVault.map(profile => {
                const cards = getVaultedCards(profile.id);
                return (
                  <div key={profile.id} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="font-medium text-gray-900">
                          {profile.name}
                        </div>
                        <div className="text-sm text-gray-600">
                          ID: {profile.id} | LTV: {formatCurrency(profile.ltv)}
                        </div>
                      </div>
                      <Badge variant="secondary" className="mb-1">
                        {cards.length} tarjeta{cards.length !== 1 ? 's' : ''}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      {cards.map(card => (
                        <div key={card.id} className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                          <div className="flex items-center gap-2">
                            <span>{getCardIcon(card.type)}</span>
                            <span className="capitalize font-medium">{card.type}</span>
                            <span className="font-mono">****{card.last4}</span>
                          </div>
                          {card.expired && (
                            <Badge variant="warning" size="sm">Expirada</Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Tarjetas duplicadas detectadas */}
              {duplicateCards.length > 0 && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-yellow-600 text-lg">⚠️</span>
                    <div>
                      <h5 className="font-medium text-yellow-900">
                        Tarjetas Duplicadas Detectadas
                      </h5>
                      <p className="text-sm text-yellow-700">
                        Se encontraron tarjetas con el mismo número en diferentes perfiles
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {duplicateCards.map((duplicate, index) => (
                      <div key={index} className="p-2 bg-white rounded border text-sm">
                        <div className="font-medium text-gray-900 mb-1">
                          {getCardIcon(duplicate[0].type)} {duplicate[0].type.toUpperCase()} ****{duplicate[0].last4}
                        </div>
                        <div className="text-gray-600">
                          Perfiles: {duplicate[0].profileName} (#{duplicate[0].profileId}) y {duplicate[1].profileName} (#{duplicate[1].profileId})
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Elegir Resolución */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">
              ¿Cómo deseas manejar las tarjetas guardadas?
            </h4>

            <div className="space-y-3">
              <label className="flex p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="vault-action"
                  value="consolidate_vault"
                  checked={resolutionData.action === 'consolidate_vault'}
                  onChange={(e) => setResolutionData({ ...resolutionData, action: e.target.value })}
                  className="mr-3 mt-1"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">Consolidar Tarjetas</span>
                    <Badge variant="success" size="sm">Recomendado</Badge>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Transferir todas las tarjetas válidas al perfil principal y eliminar duplicados
                  </p>
                </div>
              </label>

              <label className="flex p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="vault-action"
                  value="remove_duplicates"
                  checked={resolutionData.action === 'remove_duplicates'}
                  onChange={(e) => setResolutionData({ ...resolutionData, action: e.target.value })}
                  className="mr-3 mt-1"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Solo Eliminar Duplicados</div>
                  <p className="text-sm text-gray-600 mt-1">
                    Remover tarjetas duplicadas pero mantener perfiles separados
                  </p>
                </div>
              </label>

              <label className="flex p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="vault-action"
                  value="maintain_separate"
                  checked={resolutionData.action === 'maintain_separate'}
                  onChange={(e) => setResolutionData({ ...resolutionData, action: e.target.value })}
                  className="mr-3 mt-1"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Mantener Separadas</div>
                  <p className="text-sm text-gray-600 mt-1">
                    No fusionar estos perfiles debido a las tarjetas guardadas
                  </p>
                </div>
              </label>
            </div>

            {/* Selector de perfil principal para consolidación */}
            {resolutionData.action === 'consolidate_vault' && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h5 className="font-medium text-gray-900 mb-3">
                  Selecciona el perfil que conservará las tarjetas:
                </h5>
                <div className="space-y-2">
                  {profilesWithVault.map(profile => {
                    const cards = getVaultedCards(profile.id);
                    const validCards = cards.filter(card => !card.expired);
                    return (
                      <label key={profile.id} className="flex items-center p-3 border border-gray-200 rounded cursor-pointer hover:bg-white">
                        <input
                          type="radio"
                          name="primary-profile"
                          value={profile.id}
                          checked={resolutionData.primaryProfile === profile.id}
                          onChange={(e) => setResolutionData({ 
                            ...resolutionData, 
                            primaryProfile: parseInt(e.target.value) 
                          })}
                          className="mr-3"
                        />
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">
                            {profile.name}
                          </div>
                          <div className="text-sm text-gray-600">
                            ID: {profile.id} | {validCards.length} tarjeta{validCards.length !== 1 ? 's' : ''} válida{validCards.length !== 1 ? 's' : ''}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>

                <div className="mt-3 space-y-2">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="remove-expired"
                      checked={resolutionData.removeExpired}
                      onChange={(e) => setResolutionData({ 
                        ...resolutionData, 
                        removeExpired: e.target.checked 
                      })}
                      className="mr-2"
                    />
                    <label htmlFor="remove-expired" className="text-sm text-gray-700">
                      Eliminar tarjetas expiradas automáticamente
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
                {resolutionData.action === 'consolidate_vault' && (
                  <>
                    <div>• <strong>Acción:</strong> Consolidar todas las tarjetas</div>
                    <div>• <strong>Perfil destino:</strong> #{resolutionData.primaryProfile}</div>
                    <div>• <strong>Tarjetas expiradas:</strong> {resolutionData.removeExpired ? 'Se eliminarán' : 'Se conservarán'}</div>
                    <div>• <strong>Duplicados:</strong> Se eliminarán automáticamente</div>
                  </>
                )}
                
                {resolutionData.action === 'remove_duplicates' && (
                  <>
                    <div>• <strong>Acción:</strong> Eliminar solo duplicados</div>
                    <div>• <strong>Perfiles:</strong> Se mantendrán separados</div>
                    <div>• <strong>Tarjetas duplicadas:</strong> Se removerán ({duplicateCards.length} detectada{duplicateCards.length !== 1 ? 's' : ''})</div>
                  </>
                )}
                
                {resolutionData.action === 'maintain_separate' && (
                  <>
                    <div>• <strong>Acción:</strong> Mantener perfiles separados</div>
                    <div>• <strong>Razón:</strong> Conservar métodos de pago individuales</div>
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

            {resolutionData.action === 'consolidate_vault' && (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <span className="text-yellow-600 text-lg">⚠️</span>
                  <div className="text-sm">
                    <div className="font-medium text-yellow-900 mb-1">
                      Consideraciones de Seguridad:
                    </div>
                    <ul className="text-yellow-800 space-y-1">
                      <li>• Las tarjetas se transferirán de forma segura</li>
                      <li>• Los tokens de pago se actualizarán automáticamente</li>
                      <li>• Se mantendrá el historial de transacciones</li>
                      <li>• Se notificará al cliente sobre la consolidación</li>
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

export default VaultedCardsWizard;
