import React from 'react';
import Badge from '../ui/Badge';

/**
 * Preview del perfil consolidado después de la fusión
 * Muestra cómo quedaría el perfil final con todos los datos combinados
 */
const ClusterPreview = ({ cluster, selectedProfile, resolvedConflicts }) => {
  // Generar perfil consolidado
  const generatePreview = () => {
    if (!cluster || !selectedProfile) return null;

    const baseProfile = cluster.profiles.find(p => p.id === selectedProfile) || cluster.profiles[0];
    const preview = { ...baseProfile };

    // Aplicar resoluciones de conflictos
    Object.entries(resolvedConflicts).forEach(([field, resolution]) => {
      preview[field] = resolution.value;
    });

    // Consolidar métricas
    preview.combinedLTV = cluster.combinedLTV;
    preview.totalOrders = cluster.profiles.reduce((sum, p) => sum + p.orders, 0);
    preview.consolidatedProfiles = cluster.profiles.map(p => ({
      id: p.id,
      name: p.name,
      ltv: p.ltv,
      orders: p.orders
    }));

    // Consolidar tags (eliminar duplicados)
    const allTags = cluster.profiles.flatMap(p => p.tags || []);
    preview.consolidatedTags = [...new Set(allTags)];

    return preview;
  };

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

  // Detectar cambios aplicados
  const getChangesApplied = () => {
    const changes = [];
    
    // Conflictos resueltos
    Object.entries(resolvedConflicts).forEach(([field, resolution]) => {
      changes.push({
        type: 'conflict_resolved',
        field,
        value: resolution.value,
        profileId: resolution.profileId
      });
    });

    // Datos consolidados
    changes.push({
      type: 'metrics_combined',
      ltv: cluster.combinedLTV,
      orders: cluster.profiles.reduce((sum, p) => sum + p.orders, 0)
    });

    return changes;
  };

  const preview = generatePreview();
  const changes = getChangesApplied();

  if (!preview) {
    return (
      <div className="p-4 text-center text-gray-500">
        <p>Selecciona un perfil para ver el preview</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header del preview */}
      <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-green-100 rounded-full">
            <span className="text-xl">✨</span>
          </div>
          <div>
            <h3 className="font-semibold text-green-900">Perfil Consolidado</h3>
            <p className="text-sm text-green-700">
              Resultado final después de la fusión
            </p>
          </div>
        </div>
        <Badge variant="success" className="text-sm">
          {cluster.profiles.length} → 1 perfil
        </Badge>
      </div>

      {/* Información principal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Datos personales */}
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900 border-b border-gray-200 pb-2">
            Información Personal
          </h4>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">ID Principal:</span>
              <span className="font-mono font-semibold">{preview.id}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Nombre:</span>
              <span className="font-medium">{preview.name}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Email:</span>
              <span className="font-mono text-sm">{preview.email}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Teléfono:</span>
              <span className="font-mono text-sm">{preview.phone}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">RFC/Tax ID:</span>
              <span className="font-mono text-sm">{preview.taxId}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">País:</span>
              <span>{preview.country}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Fecha creación:</span>
              <span className="text-sm">{formatDate(preview.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Métricas consolidadas */}
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900 border-b border-gray-200 pb-2">
            Métricas Consolidadas
          </h4>
          
          <div className="space-y-3">
            <div className="p-3 bg-green-50 rounded border border-green-200">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-green-800">LTV Total:</span>
                <span className="font-bold text-green-900">
                  {formatCurrency(preview.combinedLTV)}
                </span>
              </div>
              <div className="text-xs text-green-600 mt-1">
                Combinado de {cluster.profiles.length} perfiles
              </div>
            </div>
            
            <div className="p-3 bg-blue-50 rounded border border-blue-200">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-blue-800">Pedidos Totales:</span>
                <span className="font-bold text-blue-900">
                  {preview.totalOrders}
                </span>
              </div>
              <div className="text-xs text-blue-600 mt-1">
                Historial completo consolidado
              </div>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Promedio por pedido:</span>
              <span className="font-medium">
                {formatCurrency(preview.combinedLTV / preview.totalOrders)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Perfiles consolidados */}
      <div className="space-y-4">
        <h4 className="font-semibold text-gray-900 border-b border-gray-200 pb-2">
          Perfiles Consolidados
        </h4>
        
        <div className="space-y-2">
          {preview.consolidatedProfiles.map((profile, index) => (
            <div 
              key={profile.id}
              className={`flex items-center justify-between p-3 rounded border ${
                profile.id === selectedProfile 
                  ? 'bg-blue-50 border-blue-200' 
                  : 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm">#{profile.id}</span>
                <span className="font-medium">{profile.name}</span>
                {profile.id === selectedProfile && (
                  <Badge variant="primary" size="sm">Principal</Badge>
                )}
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span>{formatCurrency(profile.ltv)}</span>
                <span>{profile.orders} pedidos</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tags consolidados */}
      {preview.consolidatedTags && preview.consolidatedTags.length > 0 && (
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900 border-b border-gray-200 pb-2">
            Tags Consolidados
          </h4>
          
          <div className="flex flex-wrap gap-2">
            {preview.consolidatedTags.map((tag, index) => (
              <Badge key={index} variant="neutral" size="sm">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Cambios aplicados */}
      {changes.length > 0 && (
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900 border-b border-gray-200 pb-2">
            Cambios Aplicados
          </h4>
          
          <div className="space-y-2">
            {changes.map((change, index) => (
              <div key={index} className="flex items-center gap-3 p-2 bg-gray-50 rounded text-sm">
                {change.type === 'conflict_resolved' ? (
                  <>
                    <span className="text-green-600">✅</span>
                    <span>
                      <strong>Campo {change.field}:</strong> Resuelto con valor "{change.value}" 
                      del perfil #{change.profileId}
                    </span>
                  </>
                ) : change.type === 'metrics_combined' ? (
                  <>
                    <span className="text-blue-600">📊</span>
                    <span>
                      <strong>Métricas combinadas:</strong> LTV {formatCurrency(change.ltv)} 
                      y {change.orders} pedidos totales
                    </span>
                  </>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Advertencias */}
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="flex items-start gap-3">
          <span className="text-yellow-600 text-lg">⚠️</span>
          <div className="text-sm">
            <div className="font-medium text-yellow-900 mb-1">Importante:</div>
            <ul className="text-yellow-800 space-y-1">
              <li>• Esta fusión puede revertirse en las próximas 48 horas</li>
              <li>• El ID principal ({preview.id}) se mantendrá como identificador único</li>
              <li>• Los otros IDs quedarán como referencias históricas</li>
              <li>• Todo el historial de pedidos se consolidará</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClusterPreview;
