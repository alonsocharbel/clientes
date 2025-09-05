import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useClusters from '../../hooks/useClusters';
import useAnchors from '../../hooks/useAnchors';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';
import Table from '../ui/Table';
import ClusterMetrics from './ClusterMetrics';
import RollbackModal from './RollbackModal';

/**
 * Componente principal para mostrar la lista de clusters de clientes fusionables
 * Implementa vista de tabla con filtros, estadísticas y acciones masivas
 */
const ClustersList = () => {
  const navigate = useNavigate();
  const {
    clusters,
    stats,
    analytics,
    loading,
    error,
    filters,
    pagination,
    sorting,
    updateFilters,
    updatePagination,
    updateSorting,
    dismissCluster,
    rollbackCluster,
    refresh,
    clusterStatuses,
    blockingReasons
  } = useClusters();

  const { anchorTypes } = useAnchors();

  const [selectedClusters, setSelectedClusters] = useState([]);
  const [showDismissModal, setShowDismissModal] = useState(false);
  const [showRollbackModal, setShowRollbackModal] = useState(false);
  const [dismissReason, setDismissReason] = useState('');
  const [clusterToAction, setClusterToAction] = useState(null);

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

  // Obtener color del badge según el status
  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'fusionable': return 'success';
      case 'blocked': return 'warning';
      case 'merged': return 'secondary';
      case 'dismissed': return 'neutral';
      default: return 'neutral';
    }
  };

  // Obtener íconos de anclas
  const getAnchorIcons = (anchors) => {
    const icons = anchors.map(anchor => anchorTypes[anchor.type]?.icon || '🔗');
    return [...new Set(icons)].join(' ');
  };

  // Manejar selección de clusters
  const handleClusterSelection = (clusterId, selected) => {
    if (selected) {
      setSelectedClusters([...selectedClusters, clusterId]);
    } else {
      setSelectedClusters(selectedClusters.filter(id => id !== clusterId));
    }
  };

  // Seleccionar todos los clusters
  const handleSelectAll = (selected) => {
    if (selected) {
      setSelectedClusters(clusters.filter(cluster => cluster && cluster.id !== undefined && cluster.id !== null).map(cluster => cluster.id));
    } else {
      setSelectedClusters([]);
    }
  };

  // Manejar descarte de cluster
  const handleDismissCluster = async () => {
    if (!clusterToAction || !dismissReason) return;

    const result = await dismissCluster(clusterToAction.id, dismissReason);
    if (result.success) {
      setShowDismissModal(false);
      setClusterToAction(null);
      setDismissReason('');
    }
  };

  // Manejar rollback de cluster
  const handleRollbackCluster = async () => {
    if (!clusterToAction) return;

    const result = await rollbackCluster(clusterToAction.id);
    if (result.success) {
      setShowRollbackModal(false);
      setClusterToAction(null);
    }
  };

  // Configuración de columnas de la tabla
  const columns = [
    {
      key: 'selection',
      title: '',
      width: '50px',
      render: (cluster) => {
        const clusterId = cluster?.id;
        const hasValidId = clusterId !== undefined && clusterId !== null;
        return (
          <input
            type="checkbox"
            checked={hasValidId && selectedClusters.includes(clusterId)}
            onChange={(e) => handleClusterSelection(clusterId, e.target.checked)}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            disabled={!hasValidId}
          />
        );
      }
    },
    {
      key: 'id',
      title: 'ID Cluster',
      sortable: true,
      render: (cluster) => (
        <div className="font-mono text-sm text-blue-600">
          #{cluster?.id || 'N/A'}
        </div>
      )
    },
    {
      key: 'profiles',
      title: 'Perfiles',
      sortable: true,
      render: (cluster) => (
        <div className="flex flex-col gap-1">
          <div className="font-semibold">
            {cluster?.profiles?.length || 0} perfiles
          </div>
          <div className="text-xs text-gray-600">
            ID Principal: {cluster?.canonicalProfile?.id || 'N/A'}
          </div>
        </div>
      )
    },
    {
      key: 'anchors',
      title: 'Anclas',
      render: (cluster) => {
        const anchors = cluster?.anchors || [];
        return (
          <div className="flex flex-col gap-1">
            <div className="text-lg">
              {getAnchorIcons(anchors)}
            </div>
            <div className="text-xs text-gray-600">
              {anchors.length} ancla{anchors.length !== 1 ? 's' : ''}
            </div>
          </div>
        );
      }
    },
    {
      key: 'combinedLTV',
      title: 'LTV Combinado',
      sortable: true,
      render: (cluster) => (
        <div className="font-semibold text-green-700">
          {formatCurrency(cluster?.combinedLTV || 0)}
        </div>
      )
    },
    {
      key: 'score',
      title: 'Score',
      sortable: true,
      render: (cluster) => {
        const score = cluster?.score || 0;
        return (
          <div className="flex items-center gap-2">
            <div className="font-semibold">{score}%</div>
            <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-300 ${
                  score >= 90 ? 'bg-green-500' : 
                  score >= 75 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>
        );
      }
    },
    {
      key: 'status',
      title: 'Estado',
      sortable: true,
      render: (cluster) => {
        const status = cluster?.status || 'unknown';
        const blockingIssues = cluster?.blockingIssues || [];
        return (
          <div className="flex flex-col gap-1">
            <Badge variant={getStatusBadgeVariant(status)}>
              {clusterStatuses[status] || 'Desconocido'}
            </Badge>
            {blockingIssues.length > 0 && (
              <div className="text-xs text-orange-600">
                {blockingIssues.length} bloqueo{blockingIssues.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>
        );
      }
    },
    {
      key: 'createdAt',
      title: 'Detectado',
      sortable: true,
      render: (cluster) => (
        <div className="text-sm text-gray-600">
          {cluster?.createdAt ? formatDate(cluster.createdAt) : 'N/A'}
        </div>
      )
    },
    {
      key: 'actions',
      title: 'Acciones',
      width: '200px',
      render: (cluster) => {
        const clusterId = cluster?.id;
        const status = cluster?.status;
        const hasValidId = clusterId !== undefined && clusterId !== null;
        
        return (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="primary"
              onClick={() => navigate(`/clusters/${clusterId}`)}
              disabled={!hasValidId}
            >
              Ver Detalle
            </Button>
            
            {status === 'merged' && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setClusterToAction(cluster);
                  setShowRollbackModal(true);
                }}
              >
                Rollback
              </Button>
            )}
            
            {status === 'fusionable' && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  setClusterToAction(cluster);
                  setShowDismissModal(true);
                }}
              >
                Descartar
              </Button>
            )}
          </div>
        );
      }
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header con estadísticas */}
      <div className="duplicates-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Clientes Fusionables</h1>
            <p className="text-gray-600 mt-1">
              Sistema de clusters con detección automática de ANCLAS
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={refresh} disabled={loading}>
              {loading ? 'Refrescando...' : 'Refrescar'}
            </Button>
            <Button 
              variant="primary"
              onClick={() => navigate('/clusters/analytics')}
            >
              Ver Analytics
            </Button>
          </div>
        </div>

        {/* Métricas principales */}
        <ClusterMetrics stats={stats} analytics={analytics} />
      </div>

      {/* Filtros */}
      <Card>
        <div className="p-4">
          <div className="filters-row grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Filtro por estado */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estado
              </label>
              <select
                value={filters.status}
                onChange={(e) => updateFilters({ status: e.target.value })}
                className="w-full p-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="all">Todos los estados</option>
                <option value="fusionable">Fusionables</option>
                <option value="blocked">Bloqueados</option>
                <option value="merged">Fusionados</option>
                <option value="dismissed">Descartados</option>
              </select>
            </div>

            {/* Filtro por LTV mínimo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                LTV Mínimo
              </label>
              <input
                type="number"
                value={filters.minLTV}
                onChange={(e) => updateFilters({ minLTV: parseInt(e.target.value) || 0 })}
                className="w-full p-2 border border-gray-300 rounded-md text-sm"
                placeholder="0"
              />
            </div>

            {/* Filtro por número de perfiles */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Perfiles Mínimos
              </label>
              <select
                value={filters.minProfiles}
                onChange={(e) => updateFilters({ minProfiles: parseInt(e.target.value) })}
                className="w-full p-2 border border-gray-300 rounded-md text-sm"
              >
                <option value={2}>2+ perfiles</option>
                <option value={3}>3+ perfiles</option>
                <option value={4}>4+ perfiles</option>
                <option value={5}>5+ perfiles</option>
              </select>
            </div>

            {/* Filtro por bloqueos */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bloqueos
              </label>
              <select
                value={filters.hasBlocking === null ? 'all' : filters.hasBlocking.toString()}
                onChange={(e) => {
                  const value = e.target.value === 'all' ? null : e.target.value === 'true';
                  updateFilters({ hasBlocking: value });
                }}
                className="w-full p-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="all">Todos</option>
                <option value="false">Sin bloqueos</option>
                <option value="true">Con bloqueos</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Barra de acciones masivas */}
      {selectedClusters.length > 0 && (
        <Card>
          <div className="p-4 bg-blue-50 border border-blue-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="font-medium text-blue-900">
                  {selectedClusters.length} cluster{selectedClusters.length !== 1 ? 's' : ''} seleccionado{selectedClusters.length !== 1 ? 's' : ''}
                </span>
                <Button 
                  size="sm" 
                  variant="secondary"
                  onClick={() => setSelectedClusters([])}
                >
                  Limpiar selección
                </Button>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="destructive">
                  Descartar seleccionados
                </Button>
                <Button size="sm" variant="primary">
                  Fusionar en lote
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Tabla de clusters */}
      <Card>
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700">
            {error}
          </div>
        )}
        
        <Table
          columns={columns}
          data={clusters}
          loading={loading}
          pagination={pagination}
          onPaginationChange={updatePagination}
          sorting={sorting}
          onSortingChange={updateSorting}
          onSelectAll={handleSelectAll}
          selectedRows={selectedClusters}
          emptyMessage="No se encontraron clusters con los filtros aplicados"
        />
      </Card>

      {/* Modal de descarte */}
      {showDismissModal && clusterToAction && (
        <Modal
          isOpen={showDismissModal}
          onClose={() => setShowDismissModal(false)}
          title={`Descartar Cluster #${clusterToAction.id}`}
        >
          <div className="space-y-4">
            <p className="text-gray-700">
              ¿Por qué quieres descartar este cluster de {clusterToAction.profiles.length} perfiles?
            </p>

            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="dismiss-reason"
                  value="not_duplicates"
                  checked={dismissReason === 'not_duplicates'}
                  onChange={(e) => setDismissReason(e.target.value)}
                  className="mr-2"
                />
                <span>No son perfiles duplicados</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="radio"
                  name="dismiss-reason"
                  value="different_people"
                  checked={dismissReason === 'different_people'}
                  onChange={(e) => setDismissReason(e.target.value)}
                  className="mr-2"
                />
                <span>Son personas diferentes</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="radio"
                  name="dismiss-reason"
                  value="family_members"
                  checked={dismissReason === 'family_members'}
                  onChange={(e) => setDismissReason(e.target.value)}
                  className="mr-2"
                />
                <span>Son familiares que comparten datos</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="radio"
                  name="dismiss-reason"
                  value="business_accounts"
                  checked={dismissReason === 'business_accounts'}
                  onChange={(e) => setDismissReason(e.target.value)}
                  className="mr-2"
                />
                <span>Cuentas empresariales separadas válidas</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="radio"
                  name="dismiss-reason"
                  value="data_error"
                  checked={dismissReason === 'data_error'}
                  onChange={(e) => setDismissReason(e.target.value)}
                  className="mr-2"
                />
                <span>Error en detección de anclas</span>
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <Button 
                variant="secondary"
                onClick={() => setShowDismissModal(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button 
                variant="destructive"
                onClick={handleDismissCluster}
                disabled={!dismissReason || loading}
                className="flex-1"
              >
                {loading ? 'Descartando...' : 'Descartar Cluster'}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal de rollback */}
      {showRollbackModal && clusterToAction && (
        <RollbackModal
          isOpen={showRollbackModal}
          onClose={() => setShowRollbackModal(false)}
          cluster={clusterToAction}
          onConfirm={handleRollbackCluster}
          loading={loading}
        />
      )}
    </div>
  );
};

export default ClustersList;
