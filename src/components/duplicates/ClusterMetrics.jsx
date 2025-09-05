import React from 'react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';

/**
 * Componente para mostrar métricas y KPIs específicos de clusters
 * Muestra estadísticas resumidas y analytics detallados
 */
const ClusterMetrics = ({ stats, analytics }) => {
  // Formatear números grandes
  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  // Formatear moneda
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0
    }).format(amount);
  };

  // Obtener color según el valor y tipo de métrica
  const getMetricColor = (value, type) => {
    switch (type) {
      case 'clusters':
        return value > 20 ? 'text-red-600' : value > 10 ? 'text-yellow-600' : 'text-green-600';
      case 'percentage':
        return value > 50 ? 'text-green-600' : value > 25 ? 'text-yellow-600' : 'text-gray-600';
      case 'ltv':
        return value > 100000 ? 'text-green-600' : 'text-blue-600';
      case 'time':
        return 'text-purple-600';
      default:
        return 'text-gray-900';
    }
  };

  // Obtener el top 3 de tipos de ancla más comunes
  const getTopAnchorTypes = () => {
    if (!analytics?.byAnchorType) return [];
    
    return Object.entries(analytics.byAnchorType)
      .sort(([,a], [,b]) => b.clusters - a.clusters)
      .slice(0, 3)
      .map(([type, data]) => ({ type, ...data }));
  };

  const topAnchorTypes = getTopAnchorTypes();

  // Iconos para tipos de ancla
  const anchorIcons = {
    email: '📧',
    phone: '📱',
    tax_id: '🆔',
    address_hash: '🏠',
    t1pagos_fingerprint: '💳',
    pos_loyalty: '🏪'
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Clusters totales */}
      <Card>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Clusters</p>
              <p className={`text-2xl font-bold ${getMetricColor(stats.total, 'clusters')}`}>
                {stats.total}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <span className="text-2xl">🔗</span>
            </div>
          </div>
          <div className="mt-2 flex items-center text-xs text-gray-500">
            <span>Perfiles: {analytics?.summary?.totalProfiles || 0}</span>
          </div>
        </div>
      </Card>

      {/* Clusters fusionables */}
      <Card>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Fusionables</p>
              <p className={`text-2xl font-bold ${getMetricColor(stats.fusionable, 'clusters')}`}>
                {stats.fusionable}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <span className="text-2xl">✅</span>
            </div>
          </div>
          <div className="mt-2 flex items-center text-xs text-gray-500">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
              Sin bloqueos
            </div>
          </div>
        </div>
      </Card>

      {/* Clusters bloqueados */}
      <Card>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Bloqueados</p>
              <p className={`text-2xl font-bold ${getMetricColor(stats.blocked, 'clusters')}`}>
                {stats.blocked}
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <span className="text-2xl">🚫</span>
            </div>
          </div>
          <div className="mt-2 flex items-center text-xs text-gray-500">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-orange-500 rounded-full mr-1"></div>
              Requieren resolución
            </div>
          </div>
        </div>
      </Card>

      {/* LTV recuperable */}
      <Card>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">LTV Recuperable</p>
              <p className={`text-2xl font-bold ${getMetricColor(analytics?.summary?.totalLTVRecoverable || 0, 'ltv')}`}>
                {formatCurrency(analytics?.summary?.totalLTVRecoverable || 0)}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <span className="text-2xl">💰</span>
            </div>
          </div>
          <div className="mt-2 flex items-center text-xs text-gray-500">
            <span>Potencial total</span>
          </div>
        </div>
      </Card>

      {/* Tamaño promedio de cluster */}
      <Card>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tamaño Promedio</p>
              <p className={`text-2xl font-bold ${getMetricColor(analytics?.summary?.averageClusterSize || 0, 'percentage')}`}>
                {analytics?.summary?.averageClusterSize || 0}
              </p>
            </div>
            <div className="p-3 bg-indigo-100 rounded-full">
              <span className="text-2xl">👥</span>
            </div>
          </div>
          <div className="mt-2 flex items-center text-xs text-gray-500">
            <span>perfiles por cluster</span>
          </div>
        </div>
      </Card>

      {/* Clusters de 3+ */}
      <Card>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Clusters 3+</p>
              <p className={`text-2xl font-bold ${getMetricColor(parseInt(analytics?.summary?.clustersOf3Plus) || 0, 'percentage')}`}>
                {analytics?.summary?.clustersOf3Plus || '0%'}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <span className="text-2xl">🔢</span>
            </div>
          </div>
          <div className="mt-2 flex items-center text-xs text-gray-500">
            <span>casos complejos</span>
          </div>
        </div>
      </Card>

      {/* Tiempo de resolución */}
      <Card>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tiempo Resolución</p>
              <p className={`text-2xl font-bold ${getMetricColor(0, 'time')}`}>
                {analytics?.summary?.avgResolutionTime || 'N/A'}
              </p>
            </div>
            <div className="p-3 bg-pink-100 rounded-full">
              <span className="text-2xl">⏱️</span>
            </div>
          </div>
          <div className="mt-2 flex items-center text-xs text-gray-500">
            <span>promedio</span>
          </div>
        </div>
      </Card>

      {/* Clusters fusionados */}
      <Card>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Fusionados</p>
              <p className={`text-2xl font-bold ${getMetricColor(stats.merged, 'clusters')}`}>
                {stats.merged}
              </p>
            </div>
            <div className="p-3 bg-gray-100 rounded-full">
              <span className="text-2xl">✨</span>
            </div>
          </div>
          <div className="mt-2 flex items-center text-xs text-gray-500">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-gray-500 rounded-full mr-1"></div>
              Completados
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ClusterMetrics;
