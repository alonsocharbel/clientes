import React, { useState } from 'react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';

/**
 * Componente para mostrar las anclas detectadas en un cluster
 * Muestra información detallada de cada ancla con confianza y datos
 */
const AnchorDisplay = ({ anchors, anchorTypes }) => {
  const [expandedAnchor, setExpandedAnchor] = useState(null);

  // Agrupar anclas por tipo (duras vs blandas)
  const groupAnchorsByType = () => {
    const hard = anchors.filter(anchor => anchorTypes[anchor.type]?.type === 'hard');
    const soft = anchors.filter(anchor => anchorTypes[anchor.type]?.type === 'soft');
    
    return { hard, soft };
  };

  // Obtener color de confianza
  const getConfidenceColor = (confidence) => {
    if (confidence === 100) return 'text-green-700 bg-green-100';
    if (confidence >= 90) return 'text-blue-700 bg-blue-100';
    if (confidence >= 80) return 'text-yellow-700 bg-yellow-100';
    return 'text-red-700 bg-red-100';
  };

  // Formatear datos del ancla para mostrar
  const formatAnchorData = (anchor) => {
    const { data } = anchor;
    
    switch (anchor.type) {
      case 'email':
        return `Email: ${data.email}`;
      case 'phone':
        return `Teléfono: ${data.phone}`;
      case 'tax_id':
        return `Tax ID: ${data.taxId}`;
      case 'address_hash':
        return `Hash dirección: ${data.addressHash?.slice(0, 20)}...`;
      case 't1pagos_fingerprint':
        return `T1Pagos: ${data.fingerprint?.slice(0, 20)}...`;
      case 'pos_loyalty':
        return `Loyalty ID: ${data.loyaltyId}`;
      case 'name_normalized':
        return `Nombre: ${data.normalizedName}`;
      case 'device_fingerprint':
        return `Device: ${data.fingerprint?.slice(0, 20)}...`;
      case 'ip_history':
        return `IPs comunes: ${data.commonIps?.join(', ')}`;
      case 'purchase_pattern':
        return `Similitud patrón: ${data.patternSimilarity}%`;
      case 'social_login':
        return `Social: ${data.socialLogin}`;
      case 'bank_account':
        return `Cuenta: ${data.account}`;
      default:
        return JSON.stringify(data);
    }
  };

  const { hard: hardAnchors, soft: softAnchors } = groupAnchorsByType();

  if (!anchors || anchors.length === 0) {
    return (
      <Card>
        <div className="p-6 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl text-gray-400">🔗</span>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Sin anclas detectadas
          </h3>
          <p className="text-gray-600">
            No se encontraron datos en común entre los perfiles
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Anclas Detectadas
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Datos en común que conectan estos perfiles
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="success" className="text-sm">
              {hardAnchors.length} dura{hardAnchors.length !== 1 ? 's' : ''}
            </Badge>
            <Badge variant="neutral" className="text-sm">
              {softAnchors.length} blanda{softAnchors.length !== 1 ? 's' : ''}
            </Badge>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Anclas Duras */}
        {hardAnchors.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <h3 className="font-medium text-gray-900">Anclas Duras</h3>
              <Badge variant="success" size="sm">100% confianza</Badge>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Datos exactamente idénticos que garantizan que son el mismo cliente
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {hardAnchors.map((anchor, index) => {
                const config = anchorTypes[anchor.type];
                const isExpanded = expandedAnchor === `hard-${index}`;
                
                return (
                  <div 
                    key={`hard-${index}`}
                    className="border border-green-200 rounded-lg bg-green-50"
                  >
                    <div 
                      className="p-3 cursor-pointer"
                      onClick={() => setExpandedAnchor(isExpanded ? null : `hard-${index}`)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{config?.icon}</span>
                          <div>
                            <div className="font-medium text-gray-900">
                              {config?.name}
                            </div>
                            <div className="text-sm text-gray-600">
                              {anchor.profiles.length} perfil{anchor.profiles.length !== 1 ? 'es' : ''}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <div className={`px-2 py-1 rounded text-xs font-medium ${getConfidenceColor(anchor.confidence)}`}>
                            {anchor.confidence}%
                          </div>
                          <span className={`transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                            ▼
                          </span>
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-3 pb-3 border-t border-green-200">
                        <div className="mt-3 space-y-2">
                          <div className="text-sm">
                            <span className="font-medium text-gray-700">Datos:</span>
                            <div className="mt-1 p-2 bg-white rounded border font-mono text-sm">
                              {formatAnchorData(anchor)}
                            </div>
                          </div>
                          
                          <div className="text-sm">
                            <span className="font-medium text-gray-700">Perfiles conectados:</span>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {anchor.profiles.map(profileId => (
                                <Badge key={profileId} variant="neutral" size="sm">
                                  #{profileId}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Anclas Blandas */}
        {softAnchors.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <h3 className="font-medium text-gray-900">Anclas Blandas</h3>
              <Badge variant="neutral" size="sm">85-95% confianza</Badge>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Datos similares que sugieren que podrían ser el mismo cliente
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {softAnchors.map((anchor, index) => {
                const config = anchorTypes[anchor.type];
                const isExpanded = expandedAnchor === `soft-${index}`;
                
                return (
                  <div 
                    key={`soft-${index}`}
                    className="border border-blue-200 rounded-lg bg-blue-50"
                  >
                    <div 
                      className="p-3 cursor-pointer"
                      onClick={() => setExpandedAnchor(isExpanded ? null : `soft-${index}`)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{config?.icon}</span>
                          <div>
                            <div className="font-medium text-gray-900">
                              {config?.name}
                            </div>
                            <div className="text-sm text-gray-600">
                              {anchor.profiles.length} perfil{anchor.profiles.length !== 1 ? 'es' : ''}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <div className={`px-2 py-1 rounded text-xs font-medium ${getConfidenceColor(anchor.confidence)}`}>
                            {anchor.confidence}%
                          </div>
                          <span className={`transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                            ▼
                          </span>
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-3 pb-3 border-t border-blue-200">
                        <div className="mt-3 space-y-2">
                          <div className="text-sm">
                            <span className="font-medium text-gray-700">Datos:</span>
                            <div className="mt-1 p-2 bg-white rounded border font-mono text-sm">
                              {formatAnchorData(anchor)}
                            </div>
                          </div>
                          
                          <div className="text-sm">
                            <span className="font-medium text-gray-700">Perfiles conectados:</span>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {anchor.profiles.map(profileId => (
                                <Badge key={profileId} variant="neutral" size="sm">
                                  #{profileId}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div className="text-sm">
                            <span className="font-medium text-gray-700">Algoritmo:</span>
                            <div className="mt-1 text-xs text-gray-600">
                              {anchor.type === 'name_normalized' && 'Normalización de nombres con similitud fonética'}
                              {anchor.type === 'address_hash' && 'Hash normalizado de dirección postal'}
                              {anchor.type === 'device_fingerprint' && 'Huella digital del dispositivo/navegador'}
                              {anchor.type === 'ip_history' && 'Análisis de historial de IPs compartidas'}
                              {anchor.type === 'purchase_pattern' && 'Análisis de patrones de compra similares'}
                              {anchor.type === 'social_login' && 'Vinculación a través de redes sociales'}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Resumen de fortaleza */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-start gap-3">
            <span className="text-lg">🔍</span>
            <div className="text-sm">
              <div className="font-medium text-gray-900 mb-1">Análisis de Fortaleza:</div>
              <div className="text-gray-700 space-y-1">
                <div>
                  • <strong>{hardAnchors.length} ancla{hardAnchors.length !== 1 ? 's' : ''} dura{hardAnchors.length !== 1 ? 's' : ''}:</strong> Garantiza{hardAnchors.length === 1 ? '' : 'n'} que son el mismo cliente
                </div>
                <div>
                  • <strong>{softAnchors.length} ancla{softAnchors.length !== 1 ? 's' : ''} blanda{softAnchors.length !== 1 ? 's' : ''}:</strong> Refuerza{softAnchors.length === 1 ? '' : 'n'} la conexión con datos similares
                </div>
                <div>
                  • <strong>Score total:</strong> {Math.round((hardAnchors.length * 100 + softAnchors.reduce((sum, a) => sum + a.confidence, 0)) / anchors.length)}% de confianza
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default AnchorDisplay;
