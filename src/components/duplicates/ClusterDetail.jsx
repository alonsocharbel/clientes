import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useClusters from '../../hooks/useClusters';
import useAnchors from '../../hooks/useAnchors';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';
import Tabs from '../ui/Tabs';
import ProfileSelector from './ProfileSelector';
import ClusterPreview from './ClusterPreview';
import ConflictResolver from './ConflictResolver';
import AnchorDisplay from './AnchorDisplay';
import StoreCreditWizard from './wizards/StoreCreditWizard';
import SubscriptionWizard from './wizards/SubscriptionWizard';
import B2BWizard from './wizards/B2BWizard';
import VaultedCardsWizard from './wizards/VaultedCardsWizard';

/**
 * Vista detallada de cluster N-a-1 con interfaz lado-a-lado
 * Panel izquierdo: selección de perfiles
 * Panel derecho: preview consolidado y resolución de conflictos
 */
const ClusterDetail = () => {
  const { clusterId } = useParams();
  const navigate = useNavigate();
  const { getCluster, mergeCluster, resolveBlocking, blockingReasons } = useClusters();
  const { anchorTypes } = useAnchors();

  // Estado del cluster
  const [cluster, setCluster] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Estado de la interfaz
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [resolvedConflicts, setResolvedConflicts] = useState({});
  const [showMergeModal, setShowMergeModal] = useState(false);
  const [activeWizard, setActiveWizard] = useState(null);

  // Estado de wizards
  const [wizardData, setWizardData] = useState({});

  // Cargar datos del cluster
  useEffect(() => {
    const loadCluster = () => {
      const clusterData = getCluster(parseInt(clusterId));
      if (clusterData) {
        setCluster(clusterData);
        // Seleccionar perfil canónico por defecto
        setSelectedProfile(clusterData.canonicalProfile?.id || clusterData.profiles[0]?.id);
      } else {
        setError('Cluster no encontrado');
      }
    };

    loadCluster();
  }, [clusterId, getCluster]);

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
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Detectar conflictos entre perfiles
  const detectConflicts = () => {
    if (!cluster || cluster.profiles.length < 2) return {};

    const conflicts = {};
    const fields = ['email', 'phone', 'name', 'country', 'taxId'];

    fields.forEach(field => {
      const values = cluster.profiles.map(profile => profile[field]).filter(Boolean);
      const uniqueValues = [...new Set(values)];
      
      if (uniqueValues.length > 1) {
        conflicts[field] = {
          field,
          values: uniqueValues,
          profiles: cluster.profiles.filter(p => p[field]),
          resolved: resolvedConflicts[field] || null
        };
      }
    });

    return conflicts;
  };

  // Resolver conflicto individual
  const resolveConflict = (field, value, profile) => {
    setResolvedConflicts(prev => ({
      ...prev,
      [field]: { value, profileId: profile.id }
    }));
  };

  // Generar perfil consolidado
  const generateConsolidatedProfile = () => {
    if (!cluster) return null;

    const baseProfile = cluster.profiles.find(p => p.id === selectedProfile) || cluster.profiles[0];
    const conflicts = detectConflicts();

    // Aplicar resoluciones de conflictos
    const consolidated = { ...baseProfile };
    Object.entries(resolvedConflicts).forEach(([field, resolution]) => {
      consolidated[field] = resolution.value;
    });

    // Consolidar métricas
    consolidated.combinedLTV = cluster.combinedLTV;
    consolidated.totalOrders = cluster.profiles.reduce((sum, p) => sum + p.orders, 0);
    consolidated.combinedProfiles = cluster.profiles.map(p => p.id);

    return consolidated;
  };

  // Iniciar wizard de resolución
  const startWizard = (wizardType) => {
    setActiveWizard(wizardType);
  };

  // Completar wizard
  const completeWizard = async (wizardType, data) => {
    setWizardData(prev => ({ ...prev, [wizardType]: data }));
    
    // Resolver bloqueo
    const result = await resolveBlocking(cluster.id, wizardType, data);
    if (result.success) {
      // Actualizar cluster
      const updatedCluster = getCluster(parseInt(clusterId));
      setCluster(updatedCluster);
    }
    
    setActiveWizard(null);
  };

  // Manejar fusión del cluster
  const handleMergeCluster = async () => {
    if (!cluster || !selectedProfile) return;

    setLoading(true);
    const consolidatedProfile = generateConsolidatedProfile();
    
    const result = await mergeCluster(cluster.id, selectedProfile, {
      consolidatedProfile,
      resolvedConflicts,
      wizardData
    });

    if (result.success) {
      navigate('/fusionables', { 
        state: { message: 'Cluster fusionado exitosamente' }
      });
    } else {
      setError(result.error);
    }
    
    setLoading(false);
    setShowMergeModal(false);
  };

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Button onClick={() => navigate('/fusionables')}>
            Volver a Clusters
          </Button>
        </div>
      </div>
    );
  }

  if (!cluster) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando cluster...</p>
        </div>
      </div>
    );
  }

  const conflicts = detectConflicts();
  const hasConflicts = Object.keys(conflicts).length > 0;
  const canMerge = cluster.status === 'fusionable' && (!hasConflicts || Object.keys(resolvedConflicts).length === Object.keys(conflicts).length);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/fusionables')}
          >
            ← Volver
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Cluster #{cluster.id}
            </h1>
            <p className="text-gray-600 mt-1">
              {cluster.profiles.length} perfiles • {formatCurrency(cluster.combinedLTV)} LTV combinado
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Badge 
            variant={cluster.status === 'fusionable' ? 'success' : 'warning'}
            className="text-sm"
          >
            {cluster.status === 'fusionable' ? 'Listo para fusionar' : 'Bloqueado'}
          </Badge>
          <div className="text-right text-sm text-gray-500">
            Score: <span className="font-semibold">{cluster.score}%</span>
          </div>
        </div>
      </div>

      {/* Anclas detectadas */}
      <AnchorDisplay anchors={cluster.anchors} anchorTypes={anchorTypes} />

      {/* Bloqueos activos */}
      {cluster.blockingIssues.length > 0 && (
        <Card>
          <div className="p-4 bg-orange-50 border border-orange-200">
            <h3 className="font-semibold text-orange-900 mb-3">
              Bloqueos detectados - Requieren resolución
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {cluster.blockingIssues.map(issue => {
                const reason = blockingReasons[issue];
                return (
                  <div key={issue} className="flex items-center justify-between p-3 bg-white rounded border">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{reason?.icon}</span>
                      <div>
                        <div className="font-medium text-sm">{reason?.name}</div>
                        <div className="text-xs text-gray-600">{reason?.description}</div>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      variant="primary"
                      onClick={() => startWizard(issue)}
                    >
                      Resolver
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      )}

      {/* Vista lado-a-lado */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 cluster-detail-grid">
        {/* Panel izquierdo: Selector de perfiles */}
        <Card className="profile-selector-panel">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Seleccionar Perfil Principal
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Elige qué perfil conservar como principal después de la fusión
            </p>
          </div>
          
          <ProfileSelector
            profiles={cluster.profiles}
            selectedProfile={selectedProfile}
            onSelectProfile={setSelectedProfile}
            canonicalProfile={cluster.canonicalProfile}
            anchors={cluster.anchors}
          />
        </Card>

        {/* Panel derecho: Preview y resolución */}
        <Card className="preview-panel">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Preview del Resultado
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Vista del perfil consolidado después de la fusión
            </p>
          </div>

          <div className="p-4 space-y-4">
            {/* Tabs para diferentes vistas */}
            <Tabs
              tabs={[
                { 
                  key: 'preview', 
                  label: 'Vista Previa',
                  content: (
                    <ClusterPreview
                      cluster={cluster}
                      selectedProfile={selectedProfile}
                      resolvedConflicts={resolvedConflicts}
                    />
                  )
                },
                { 
                  key: 'conflicts', 
                  label: `Conflictos ${hasConflicts ? `(${Object.keys(conflicts).length})` : ''}`,
                  badge: hasConflicts ? Object.keys(conflicts).length : null,
                  content: (
                    <ConflictResolver
                      conflicts={conflicts}
                      onResolveConflict={resolveConflict}
                      resolvedConflicts={resolvedConflicts}
                    />
                  )
                },
                { 
                  key: 'anchors', 
                  label: 'Detalles Anclas',
                  content: (
                    <div className="space-y-4">
                      {cluster.anchors.map((anchor, index) => (
                        <div key={index} className="p-3 bg-gray-50 rounded border">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-lg">{anchorTypes[anchor.type]?.icon}</span>
                            <span className="font-medium">{anchorTypes[anchor.type]?.name}</span>
                            <Badge variant="success" size="sm">{anchor.confidence}%</Badge>
                          </div>
                          <div className="text-sm text-gray-600">
                            <strong>Perfiles:</strong> {anchor.profiles.join(', ')}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">
                            <strong>Datos:</strong> {JSON.stringify(anchor.data)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                }
              ]}
            />
          </div>
        </Card>
      </div>

      {/* Acciones principales */}
      <div className="flex justify-between items-center">
        <div className="flex gap-3">
          <Button 
            variant="secondary" 
            onClick={() => navigate('/fusionables')}
          >
            Cancelar
          </Button>
          <Button 
            variant="destructive"
            onClick={() => {/* Implementar descarte */}}
          >
            Descartar Cluster
          </Button>
        </div>

        <div className="flex gap-3">
          {hasConflicts && (
            <div className="text-sm text-orange-600 mr-4">
              ⚠️ Resolver {Object.keys(conflicts).length - Object.keys(resolvedConflicts).length} conflicto{Object.keys(conflicts).length - Object.keys(resolvedConflicts).length !== 1 ? 's' : ''} restante{Object.keys(conflicts).length - Object.keys(resolvedConflicts).length !== 1 ? 's' : ''}
            </div>
          )}
          
          <Button 
            variant="primary"
            size="lg"
            onClick={() => setShowMergeModal(true)}
            disabled={!canMerge || loading}
          >
            {loading ? 'Fusionando...' : 'Fusionar Cluster'}
          </Button>
        </div>
      </div>

      {/* Modal de confirmación de fusión */}
      {showMergeModal && (
        <Modal
          isOpen={showMergeModal}
          onClose={() => setShowMergeModal(false)}
          title="Confirmar Fusión de Cluster"
          size="lg"
        >
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded p-4">
              <h4 className="font-medium text-blue-900 mb-2">🔄 Proceso de Fusión</h4>
              <p className="text-blue-800 text-sm">
                Se fusionarán {cluster.profiles.length} perfiles en uno solo. 
                El perfil principal será ID {selectedProfile} y esta acción puede revertirse en 48 horas.
              </p>
            </div>

            <div className="space-y-3">
              <h5 className="font-medium text-gray-900">Resultado después de la fusión:</h5>
              <ul className="text-sm text-gray-700 space-y-1 bg-gray-50 p-3 rounded">
                <li>• <strong>Perfil principal:</strong> ID {selectedProfile}</li>
                <li>• <strong>LTV combinado:</strong> {formatCurrency(cluster.combinedLTV)}</li>
                <li>• <strong>Pedidos totales:</strong> {cluster.profiles.reduce((sum, p) => sum + p.orders, 0)}</li>
                <li>• <strong>Conflictos resueltos:</strong> {Object.keys(resolvedConflicts).length}</li>
                <li>• <strong>Anclas conservadas:</strong> {cluster.anchors.length}</li>
              </ul>
            </div>

            <div className="flex gap-3 pt-4">
              <Button 
                variant="secondary"
                onClick={() => setShowMergeModal(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button 
                variant="primary"
                onClick={handleMergeCluster}
                disabled={loading}
                className="flex-1"
              >
                {loading ? 'Fusionando...' : 'Confirmar Fusión'}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Wizards de resolución */}
      {activeWizard === 'store_credit' && (
        <StoreCreditWizard
          isOpen={true}
          onClose={() => setActiveWizard(null)}
          cluster={cluster}
          onComplete={(data) => completeWizard('store_credit', data)}
        />
      )}

      {activeWizard === 'subscription' && (
        <SubscriptionWizard
          isOpen={true}
          onClose={() => setActiveWizard(null)}
          cluster={cluster}
          onComplete={(data) => completeWizard('subscription', data)}
        />
      )}

      {activeWizard === 'b2b' && (
        <B2BWizard
          isOpen={true}
          onClose={() => setActiveWizard(null)}
          cluster={cluster}
          onComplete={(data) => completeWizard('b2b', data)}
        />
      )}

      {activeWizard === 'vault' && (
        <VaultedCardsWizard
          isOpen={true}
          onClose={() => setActiveWizard(null)}
          cluster={cluster}
          onComplete={(data) => completeWizard('vault', data)}
        />
      )}
    </div>
  );
};

export default ClusterDetail;
