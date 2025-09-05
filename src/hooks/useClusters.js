import { useState, useEffect, useCallback } from 'react';
import { 
  mockClusters, 
  mockClusterAnalytics, 
  getClusterStats,
  getClusterById,
  clusterStatuses,
  blockingReasons 
} from '../data/mockClusters';

/**
 * Hook para gestión completa de clusters de clientes fusionables
 * Incluye filtrado, paginación, estadísticas y acciones
 */
export const useClusters = () => {
  const [clusters, setClusters] = useState(mockClusters || []);
  const [filteredClusters, setFilteredClusters] = useState(mockClusters || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Filtros
  const [filters, setFilters] = useState({
    status: 'all',
    minLTV: 0,
    maxLTV: 1000000,
    anchorTypes: [],
    minProfiles: 2,
    maxProfiles: 10,
    hasBlocking: null
  });

  // Paginación
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: (mockClusters || []).length
  });

  // Ordenamiento
  const [sorting, setSorting] = useState({
    field: 'combinedLTV',
    direction: 'desc'
  });

  // Estadísticas - valores por defecto seguros
  const [stats, setStats] = useState({
    total: 0,
    fusionable: 0,
    blocked: 0,
    highValue: 0,
    merged: 0
  });
  
  const [analytics, setAnalytics] = useState(mockClusterAnalytics || {
    summary: {
      totalClusters: 0,
      fusionableClusters: 0,
      blockedClusters: 0,
      totalProfiles: 0,
      averageClusterSize: 0,
      clustersOf3Plus: '0%',
      totalLTVRecoverable: 0,
      avgResolutionTime: '0 días'
    },
    byAnchorType: {},
    resolutionTime: {},
    blockingReasons: {},
    recentActivity: []
  });

  // Aplicar filtros
  const applyFilters = useCallback(() => {
    if (!clusters || !Array.isArray(clusters)) {
      setFilteredClusters([]);
      return;
    }

    let filtered = [...clusters];

    // Filtro por status
    if (filters.status !== 'all') {
      filtered = filtered.filter(cluster => cluster && cluster.status === filters.status);
    }

    // Filtro por LTV
    filtered = filtered.filter(cluster => 
      cluster && 
      typeof cluster.combinedLTV === 'number' &&
      cluster.combinedLTV >= filters.minLTV && 
      cluster.combinedLTV <= filters.maxLTV
    );

    // Filtro por tipos de ancla
    if (filters.anchorTypes.length > 0) {
      filtered = filtered.filter(cluster =>
        cluster && 
        cluster.anchors &&
        Array.isArray(cluster.anchors) &&
        cluster.anchors.some(anchor => 
          anchor && filters.anchorTypes.includes(anchor.type)
        )
      );
    }

    // Filtro por número de perfiles
    filtered = filtered.filter(cluster =>
      cluster && 
      cluster.profiles &&
      Array.isArray(cluster.profiles) &&
      cluster.profiles.length >= filters.minProfiles &&
      cluster.profiles.length <= filters.maxProfiles
    );

    // Filtro por bloqueos
    if (filters.hasBlocking === true) {
      filtered = filtered.filter(cluster => 
        cluster && 
        cluster.blockingIssues && 
        Array.isArray(cluster.blockingIssues) && 
        cluster.blockingIssues.length > 0
      );
    } else if (filters.hasBlocking === false) {
      filtered = filtered.filter(cluster => 
        cluster && 
        (!cluster.blockingIssues || cluster.blockingIssues.length === 0)
      );
    }

    // Ordenamiento
    filtered.sort((a, b) => {
      if (!a || !b) return 0;
      
      const aValue = a[sorting.field];
      const bValue = b[sorting.field];
      
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;
      
      if (sorting.direction === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredClusters(filtered);
    setPagination(prev => ({
      ...prev,
      total: filtered.length,
      page: 1 // Reset a primera página al filtrar
    }));
  }, [clusters, filters, sorting]);

  // Efecto para aplicar filtros cuando cambien
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  // Efecto para inicializar estadísticas
  useEffect(() => {
    try {
      const calculatedStats = getClusterStats();
      if (calculatedStats) {
        setStats(calculatedStats);
      }
    } catch (err) {
      console.error('Error calculating stats:', err);
      setStats({
        total: 0,
        fusionable: 0,
        blocked: 0,
        highValue: 0,
        merged: 0
      });
    }
  }, [clusters]);

  // Obtener clusters paginados
  const getPaginatedClusters = useCallback(() => {
    if (!filteredClusters || !Array.isArray(filteredClusters)) {
      return [];
    }
    
    const startIndex = (pagination.page - 1) * pagination.limit;
    const endIndex = startIndex + pagination.limit;
    return filteredClusters.slice(startIndex, endIndex);
  }, [filteredClusters, pagination]);

  // Obtener clusters por estado
  const getClustersByStatus = useCallback((status) => {
    return (clusters || []).filter(cluster => cluster && cluster.status === status);
  }, [clusters]);

  // Obtener cluster por ID
  const getCluster = useCallback((id) => {
    try {
      return getClusterById(id);
    } catch (err) {
      console.error('Error getting cluster:', err);
      return null;
    }
  }, []);

  // Fusionar cluster
  const mergeCluster = useCallback(async (clusterId, selectedProfile, resolvedData) => {
    setLoading(true);
    setError(null);

    try {
      // Simular API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      setClusters(prevClusters => 
        (prevClusters || []).map(cluster => {
          if (cluster && cluster.id === clusterId) {
            return {
              ...cluster,
              status: 'merged',
              mergedAt: new Date().toISOString(),
              mergedProfile: selectedProfile,
              resolvedData: resolvedData
            };
          }
          return cluster;
        })
      );

      // Actualizar estadísticas
      const newStats = getClusterStats();
      if (newStats) {
        setStats(newStats);
      }
      
      return { success: true, message: 'Cluster fusionado exitosamente' };
    } catch (err) {
      setError('Error al fusionar cluster');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Descartar cluster
  const dismissCluster = useCallback(async (clusterId, reason) => {
    setLoading(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 800));

      setClusters(prevClusters => 
        (prevClusters || []).map(cluster => {
          if (cluster && cluster.id === clusterId) {
            return {
              ...cluster,
              status: 'dismissed',
              dismissedAt: new Date().toISOString(),
              dismissReason: reason
            };
          }
          return cluster;
        })
      );

      const newStats = getClusterStats();
      if (newStats) {
        setStats(newStats);
      }
      
      return { success: true, message: 'Cluster descartado' };
    } catch (err) {
      setError('Error al descartar cluster');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Rollback de cluster (48h)
  const rollbackCluster = useCallback(async (clusterId) => {
    setLoading(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      setClusters(prevClusters => 
        (prevClusters || []).map(cluster => {
          if (cluster && cluster.id === clusterId) {
            const { mergedAt, mergedProfile, resolvedData, ...restored } = cluster;
            return {
              ...restored,
              status: 'fusionable',
              rolledBackAt: new Date().toISOString()
            };
          }
          return cluster;
        })
      );

      const newStats = getClusterStats();
      if (newStats) {
        setStats(newStats);
      }
      
      return { success: true, message: 'Cluster restaurado exitosamente' };
    } catch (err) {
      setError('Error al hacer rollback del cluster');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Resolver bloqueo
  const resolveBlocking = useCallback(async (clusterId, blockingType, resolution) => {
    setLoading(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 1200));

      setClusters(prevClusters => 
        (prevClusters || []).map(cluster => {
          if (cluster && cluster.id === clusterId) {
            const updatedBlockingIssues = (cluster.blockingIssues || []).filter(
              issue => issue !== blockingType
            );
            
            const newStatus = updatedBlockingIssues.length === 0 ? 'fusionable' : 'blocked';
            
            return {
              ...cluster,
              blockingIssues: updatedBlockingIssues,
              status: newStatus,
              resolutions: {
                ...cluster.resolutions,
                [blockingType]: {
                  resolution,
                  resolvedAt: new Date().toISOString()
                }
              }
            };
          }
          return cluster;
        })
      );

      const newStats = getClusterStats();
      if (newStats) {
        setStats(newStats);
      }
      
      return { success: true, message: `Bloqueo ${blockingType} resuelto` };
    } catch (err) {
      setError('Error al resolver bloqueo');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // Actualizar filtros
  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  // Actualizar paginación
  const updatePagination = useCallback((newPagination) => {
    setPagination(prev => ({ ...prev, ...newPagination }));
  }, []);

  // Actualizar ordenamiento
  const updateSorting = useCallback((field, direction) => {
    setSorting({ field, direction });
  }, []);

  // Refrescar datos
  const refresh = useCallback(() => {
    setLoading(true);
    // Simular refetch
    setTimeout(() => {
      setClusters([...mockClusters]);
      const newStats = getClusterStats();
      if (newStats) {
        setStats(newStats);
      }
      setAnalytics(mockClusterAnalytics);
      setLoading(false);
    }, 500);
  }, []);

  return {
    // Datos - asegurar que siempre hay valores válidos
    clusters: filteredClusters || [], // Devolver todos los clusters filtrados
    allClusters: filteredClusters || [],
    stats: stats || {
      total: 0,
      fusionable: 0,
      blocked: 0,
      highValue: 0,
      merged: 0
    },
    analytics: analytics || {
      summary: {
        totalClusters: 0,
        fusionableClusters: 0,
        blockedClusters: 0,
        totalProfiles: 0,
        averageClusterSize: 0,
        clustersOf3Plus: '0%',
        totalLTVRecoverable: 0,
        avgResolutionTime: '0 días'
      },
      byAnchorType: {},
      resolutionTime: {},
      blockingReasons: {},
      recentActivity: []
    },
    
    // Estados
    loading,
    error,
    filters,
    pagination,
    sorting,
    
    // Funciones de datos
    getCluster,
    getClustersByStatus,
    
    // Acciones
    mergeCluster,
    dismissCluster,
    rollbackCluster,
    resolveBlocking,
    
    // Controles
    updateFilters,
    updatePagination,
    updateSorting,
    refresh,
    
    // Metadatos - asegurar que existen
    clusterStatuses: clusterStatuses || {},
    blockingReasons: blockingReasons || {}
  };
};

export default useClusters;
