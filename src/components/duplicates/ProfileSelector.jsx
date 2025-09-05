import React from 'react';
import Badge from '../ui/Badge';
import Card from '../ui/Card';

/**
 * Panel selector de perfiles para la vista ClusterDetail
 * Permite seleccionar qué perfil será el principal después de la fusión
 */
const ProfileSelector = ({ 
  profiles, 
  selectedProfile, 
  onSelectProfile, 
  canonicalProfile,
  anchors 
}) => {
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
      year: 'numeric'
    });
  };

  // Obtener anclas que conectan este perfil
  const getProfileAnchors = (profileId) => {
    return anchors.filter(anchor => anchor.profiles.includes(profileId));
  };

  // Obtener iconos de anclas para un perfil
  const getAnchorIcons = (profileId) => {
    const profileAnchors = getProfileAnchors(profileId);
    const anchorIcons = {
      email: '📧',
      phone: '📱',
      tax_id: '🆔',
      address_hash: '🏠',
      t1pagos_fingerprint: '💳',
      pos_loyalty: '🏪',
      name_normalized: '👤',
      device_fingerprint: '🖥️',
      ip_history: '🌐',
      purchase_pattern: '📊',
      social_login: '🔗',
      bank_account: '🏦'
    };
    
    return profileAnchors.map(anchor => anchorIcons[anchor.type] || '🔗').join(' ');
  };

  // Determinar si un perfil tiene ventajas
  const getProfileAdvantages = (profile) => {
    const advantages = [];
    
    // Es perfil canónico
    if (canonicalProfile && profile.id === canonicalProfile.id) {
      advantages.push({ type: 'canonical', label: 'Perfil más antiguo', icon: '👑' });
    }
    
    // Mayor LTV
    const maxLTV = Math.max(...profiles.map(p => p.ltv));
    if (profile.ltv === maxLTV) {
      advantages.push({ type: 'ltv', label: 'Mayor LTV', icon: '💰' });
    }
    
    // Más pedidos
    const maxOrders = Math.max(...profiles.map(p => p.orders));
    if (profile.orders === maxOrders) {
      advantages.push({ type: 'orders', label: 'Más pedidos', icon: '📦' });
    }
    
    // Más anclas
    const profileAnchorCount = getProfileAnchors(profile.id).length;
    const maxAnchors = Math.max(...profiles.map(p => getProfileAnchors(p.id).length));
    if (profileAnchorCount === maxAnchors && maxAnchors > 1) {
      advantages.push({ type: 'anchors', label: 'Más anclas', icon: '🔗' });
    }
    
    // Información más completa
    const completeness = [
      profile.email,
      profile.phone,
      profile.taxId,
      profile.name
    ].filter(Boolean).length;
    const maxCompleteness = Math.max(...profiles.map(p => 
      [p.email, p.phone, p.taxId, p.name].filter(Boolean).length
    ));
    if (completeness === maxCompleteness && maxCompleteness > 2) {
      advantages.push({ type: 'complete', label: 'Más completo', icon: '✅' });
    }
    
    return advantages;
  };

  // Obtener problemas potenciales de un perfil
  const getProfileIssues = (profile) => {
    const issues = [];
    
    // Bloqueos específicos del perfil
    if (profile.hasSubscription) {
      issues.push({ type: 'subscription', label: 'Suscripción activa', icon: '🔄' });
    }
    if (profile.hasB2B) {
      issues.push({ type: 'b2b', label: 'Cuenta B2B', icon: '🏢' });
    }
    if (profile.hasStoreCredit) {
      issues.push({ type: 'store_credit', label: 'Store Credit', icon: '💳' });
    }
    if (profile.hasVault) {
      issues.push({ type: 'vault', label: 'Tarjetas guardadas', icon: '🔒' });
    }
    
    // Datos incompletos
    if (!profile.email || !profile.phone) {
      issues.push({ type: 'incomplete', label: 'Datos incompletos', icon: '⚠️' });
    }
    
    return issues;
  };

  return (
    <div className="space-y-4">
      {profiles.map((profile) => {
        const isSelected = profile.id === selectedProfile;
        const isCanonical = canonicalProfile && profile.id === canonicalProfile.id;
        const advantages = getProfileAdvantages(profile);
        const issues = getProfileIssues(profile);
        const anchorIcons = getAnchorIcons(profile.id);
        
        return (
          <div
            key={profile.id}
            className={`relative cursor-pointer transition-all duration-200 ${
              isSelected 
                ? 'ring-2 ring-blue-500 shadow-md' 
                : 'hover:shadow-sm border border-gray-200'
            } rounded-lg bg-white`}
            onClick={() => onSelectProfile(profile.id)}
          >
            {/* Radio button */}
            <div className="absolute top-4 right-4">
              <input
                type="radio"
                checked={isSelected}
                onChange={() => onSelectProfile(profile.id)}
                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
            </div>

            <div className="p-4">
              {/* Header del perfil */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">
                      {profile.name}
                    </h3>
                    {isCanonical && (
                      <Badge variant="primary" size="sm">
                        <span className="mr-1">👑</span>
                        Principal
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 font-mono">
                    ID: {profile.id}
                  </p>
                  <p className="text-xs text-gray-500">
                    Creado: {formatDate(profile.createdAt)}
                  </p>
                </div>
              </div>

              {/* Información de contacto */}
              <div className="grid grid-cols-1 gap-2 mb-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 w-12">📧</span>
                  <span className="truncate">{profile.email || 'No disponible'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 w-12">📱</span>
                  <span>{profile.phone || 'No disponible'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 w-12">🆔</span>
                  <span>{profile.taxId || 'No disponible'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 w-12">🌍</span>
                  <span>{profile.country}</span>
                </div>
              </div>

              {/* Métricas */}
              <div className="grid grid-cols-2 gap-3 mb-3 p-3 bg-gray-50 rounded">
                <div className="text-center">
                  <div className="font-semibold text-green-700">
                    {formatCurrency(profile.ltv)}
                  </div>
                  <div className="text-xs text-gray-600">LTV</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-blue-700">
                    {profile.orders}
                  </div>
                  <div className="text-xs text-gray-600">Pedidos</div>
                </div>
              </div>

              {/* Anclas */}
              {anchorIcons && (
                <div className="mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-700">Anclas:</span>
                    <span className="text-lg">{anchorIcons}</span>
                    <span className="text-xs text-gray-500">
                      ({getProfileAnchors(profile.id).length} ancla{getProfileAnchors(profile.id).length !== 1 ? 's' : ''})
                    </span>
                  </div>
                </div>
              )}

              {/* Ventajas */}
              {advantages.length > 0 && (
                <div className="mb-3">
                  <div className="flex flex-wrap gap-1">
                    {advantages.map((advantage, index) => (
                      <Badge 
                        key={index} 
                        variant="success" 
                        size="sm"
                        className="text-xs"
                      >
                        <span className="mr-1">{advantage.icon}</span>
                        {advantage.label}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Problemas */}
              {issues.length > 0 && (
                <div className="mb-3">
                  <div className="flex flex-wrap gap-1">
                    {issues.map((issue, index) => (
                      <Badge 
                        key={index} 
                        variant="warning" 
                        size="sm"
                        className="text-xs"
                      >
                        <span className="mr-1">{issue.icon}</span>
                        {issue.label}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Recomendación */}
              {isSelected && (
                <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-blue-600">ℹ️</span>
                    <span className="text-blue-800 font-medium">
                      Este será el perfil principal después de la fusión
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Información adicional */}
      <div className="p-4 bg-gray-50 rounded-lg text-sm text-gray-600">
        <div className="flex items-start gap-2">
          <span className="text-base">💡</span>
          <div>
            <div className="font-medium mb-1">Recomendación:</div>
            <ul className="space-y-1 text-xs">
              <li>• Elige el perfil con más información completa</li>
              <li>• Considera el perfil con mayor LTV si son similares</li>
              <li>• El perfil marcado como "Principal" es el más antiguo</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSelector;
