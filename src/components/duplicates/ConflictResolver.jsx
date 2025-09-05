import React, { useState } from 'react';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

/**
 * Componente para resolver conflictos campo por campo
 * Permite elegir entre N opciones cuando hay datos diferentes entre perfiles
 */
const ConflictResolver = ({ conflicts, onResolveConflict, resolvedConflicts }) => {
  const [expandedConflict, setExpandedConflict] = useState(null);

  // Mapeo de nombres de campos amigables
  const fieldLabels = {
    email: { label: 'Email', icon: '📧', type: 'contact' },
    phone: { label: 'Teléfono', icon: '📱', type: 'contact' },
    name: { label: 'Nombre', icon: '👤', type: 'personal' },
    country: { label: 'País', icon: '🌍', type: 'location' },
    taxId: { label: 'RFC/Tax ID', icon: '🆔', type: 'fiscal' },
    address: { label: 'Dirección', icon: '🏠', type: 'location' },
    birthDate: { label: 'Fecha de nacimiento', icon: '📅', type: 'personal' }
  };

  // Obtener información del campo
  const getFieldInfo = (fieldName) => {
    return fieldLabels[fieldName] || { label: fieldName, icon: '📝', type: 'other' };
  };

  // Obtener color del tipo de campo
  const getTypeColor = (type) => {
    switch (type) {
      case 'contact': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'personal': return 'text-green-600 bg-green-50 border-green-200';
      case 'fiscal': return 'text-red-600 bg-red-50 border-red-200';
      case 'location': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  // Recomendar mejor opción
  const getBestOption = (conflict) => {
    const { values, profiles } = conflict;
    
    // Criterios de evaluación
    const scoreOption = (value, profile) => {
      let score = 0;
      
      // Preferir valores más completos
      if (value && value.length > 0) score += 10;
      
      // Preferir perfiles con más LTV
      if (profile.ltv) score += Math.min(profile.ltv / 1000, 50);
      
      // Preferir perfiles más antiguos
      if (profile.createdAt) {
        const age = Date.now() - new Date(profile.createdAt).getTime();
        score += Math.min(age / (1000 * 60 * 60 * 24 * 30), 20); // Max 20 puntos por antigüedad
      }
      
      // Preferir formato más estándar (para emails, teléfonos)
      if (conflict.field === 'email' && value.includes('@') && !value.includes('+')) {
        score += 15;
      }
      
      if (conflict.field === 'phone' && value.includes('+')) {
        score += 15;
      }
      
      return score;
    };
    
    let bestValue = values[0];
    let bestScore = 0;
    let bestProfile = profiles[0];
    
    values.forEach(value => {
      const profile = profiles.find(p => p[conflict.field] === value);
      if (profile) {
        const score = scoreOption(value, profile);
        if (score > bestScore) {
          bestScore = score;
          bestValue = value;
          bestProfile = profile;
        }
      }
    });
    
    return { value: bestValue, profile: bestProfile, score: bestScore };
  };

  // Manejar resolución de conflicto
  const handleResolveConflict = (conflict, value) => {
    const profile = conflict.profiles.find(p => p[conflict.field] === value);
    onResolveConflict(conflict.field, value, profile);
  };

  if (!conflicts || Object.keys(conflicts).length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">✅</span>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Sin conflictos detectados
        </h3>
        <p className="text-gray-600">
          Todos los campos tienen valores consistentes entre perfiles
        </p>
      </div>
    );
  }

  const conflictEntries = Object.entries(conflicts);
  const resolvedCount = Object.keys(resolvedConflicts).length;

  return (
    <div className="space-y-4">
      {/* Header con progreso */}
      <div className="flex items-center justify-between p-4 bg-orange-50 border border-orange-200 rounded-lg">
        <div>
          <h3 className="font-semibold text-orange-900">
            Conflictos Detectados
          </h3>
          <p className="text-sm text-orange-700 mt-1">
            Algunos campos tienen valores diferentes entre perfiles
          </p>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-orange-900">
            {resolvedCount}/{conflictEntries.length}
          </div>
          <div className="text-xs text-orange-600">Resueltos</div>
        </div>
      </div>

      {/* Barra de progreso */}
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className="bg-orange-500 h-2 rounded-full transition-all duration-300"
          style={{ width: `${(resolvedCount / conflictEntries.length) * 100}%` }}
        />
      </div>

      {/* Lista de conflictos */}
      <div className="space-y-3">
        {conflictEntries.map(([fieldName, conflict]) => {
          const fieldInfo = getFieldInfo(fieldName);
          const isResolved = resolvedConflicts[fieldName];
          const isExpanded = expandedConflict === fieldName;
          const bestOption = getBestOption(conflict);

          return (
            <div 
              key={fieldName}
              className={`border rounded-lg transition-all duration-200 ${
                isResolved 
                  ? 'border-green-200 bg-green-50' 
                  : 'border-orange-200 bg-orange-50'
              }`}
            >
              {/* Header del conflicto */}
              <div 
                className="p-4 cursor-pointer"
                onClick={() => setExpandedConflict(isExpanded ? null : fieldName)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{fieldInfo.icon}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">
                          {fieldInfo.label}
                        </span>
                        <Badge 
                          variant={isResolved ? 'success' : 'warning'} 
                          size="sm"
                        >
                          {isResolved ? 'Resuelto' : 'Pendiente'}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        {conflict.values.length} valores diferentes encontrados
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {isResolved && (
                      <div className="text-sm text-green-700">
                        <span className="font-medium">Valor elegido:</span> {resolvedConflicts[fieldName].value}
                      </div>
                    )}
                    <span className={`transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                      ▼
                    </span>
                  </div>
                </div>
              </div>

              {/* Contenido expandido */}
              {isExpanded && (
                <div className="px-4 pb-4 border-t border-gray-200">
                  <div className="mt-4 space-y-3">
                    {/* Recomendación */}
                    {!isResolved && (
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-blue-600">💡</span>
                          <span className="font-medium text-blue-900">Recomendación:</span>
                        </div>
                        <div className="text-sm text-blue-800">
                          Se recomienda usar <strong>"{bestOption.value}"</strong> del perfil #{bestOption.profile.id}
                          (mayor LTV y datos más completos)
                        </div>
                      </div>
                    )}

                    {/* Opciones para resolver */}
                    <div className="space-y-2">
                      <h5 className="font-medium text-gray-900">
                        Elige el valor correcto:
                      </h5>
                      
                      {conflict.values.map((value, index) => {
                        const profile = conflict.profiles.find(p => p[fieldName] === value);
                        const isSelected = isResolved && resolvedConflicts[fieldName].value === value;
                        const isRecommended = bestOption.value === value;
                        
                        return (
                          <div 
                            key={index}
                            className={`p-3 border rounded cursor-pointer transition-all ${
                              isSelected 
                                ? 'border-green-500 bg-green-50' 
                                : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                            }`}
                            onClick={() => !isResolved && handleResolveConflict(conflict, value)}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <input
                                  type="radio"
                                  checked={isSelected}
                                  onChange={() => {}}
                                  className="w-4 h-4 text-blue-600"
                                />
                                <div>
                                  <div className="font-medium text-gray-900">
                                    {value}
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    Del perfil #{profile?.id} - {profile?.name}
                                  </div>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                {isRecommended && (
                                  <Badge variant="primary" size="sm">
                                    Recomendado
                                  </Badge>
                                )}
                                {isSelected && (
                                  <Badge variant="success" size="sm">
                                    Seleccionado
                                  </Badge>
                                )}
                              </div>
                            </div>
                            
                            {/* Información adicional del perfil */}
                            {profile && (
                              <div className="mt-2 pl-7 text-xs text-gray-500">
                                LTV: ${profile.ltv?.toLocaleString()} | 
                                Creado: {new Date(profile.createdAt).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Acciones */}
                    {isResolved && (
                      <div className="flex justify-end pt-2">
                        <Button 
                          size="sm" 
                          variant="secondary"
                          onClick={() => {
                            const newResolved = { ...resolvedConflicts };
                            delete newResolved[fieldName];
                            onResolveConflict(fieldName, null, null);
                          }}
                        >
                          Cambiar selección
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Resumen final */}
      {resolvedCount === conflictEntries.length && conflictEntries.length > 0 && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-3">
            <span className="text-green-600 text-xl">🎉</span>
            <div>
              <div className="font-medium text-green-900">
                ¡Todos los conflictos resueltos!
              </div>
              <div className="text-sm text-green-700">
                Ya puedes proceder con la fusión del cluster
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConflictResolver;
