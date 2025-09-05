import { useState, useCallback, useRef } from 'react';

/**
 * Hook para implementar algoritmo Union-Find para clustering de clientes
 * Maneja la formación inteligente de clusters basada en anclas detectadas
 */
export const useUnionFind = () => {
  const [clusters, setClusters] = useState(new Map());
  const [profileToCluster, setProfileToCluster] = useState(new Map());
  const parentRef = useRef(new Map());
  const rankRef = useRef(new Map());

  // Inicializar estructura Union-Find
  const initialize = useCallback((profiles) => {
    const newParent = new Map();
    const newRank = new Map();
    
    profiles.forEach(profile => {
      newParent.set(profile.id, profile.id); // Cada perfil es su propio padre inicialmente
      newRank.set(profile.id, 0); // Rango inicial 0
    });
    
    parentRef.current = newParent;
    rankRef.current = newRank;
    setClusters(new Map());
    setProfileToCluster(new Map());
  }, []);

  // Encontrar raíz con compresión de camino
  const findRoot = useCallback((profileId) => {
    const parent = parentRef.current;
    
    if (!parent.has(profileId)) {
      parent.set(profileId, profileId);
      rankRef.current.set(profileId, 0);
      return profileId;
    }
    
    if (parent.get(profileId) !== profileId) {
      // Compresión de camino: hacer que todos los nodos apunten directamente a la raíz
      parent.set(profileId, findRoot(parent.get(profileId)));
    }
    
    return parent.get(profileId);
  }, []);

  // Unir dos perfiles en el mismo cluster
  const union = useCallback((profileId1, profileId2, anchor) => {
    const root1 = findRoot(profileId1);
    const root2 = findRoot(profileId2);
    
    // Si ya están en el mismo cluster, no hacer nada
    if (root1 === root2) {
      return { success: true, newCluster: false, clusterId: root1 };
    }
    
    const parent = parentRef.current;
    const rank = rankRef.current;
    
    // Union por rango: el árbol de menor rango se convierte en subárbol del de mayor rango
    if (rank.get(root1) < rank.get(root2)) {
      parent.set(root1, root2);
      return { success: true, newCluster: true, clusterId: root2, anchor };
    } else if (rank.get(root1) > rank.get(root2)) {
      parent.set(root2, root1);
      return { success: true, newCluster: true, clusterId: root1, anchor };
    } else {
      // Mismo rango: elegir uno arbitrariamente e incrementar su rango
      parent.set(root2, root1);
      rank.set(root1, rank.get(root1) + 1);
      return { success: true, newCluster: true, clusterId: root1, anchor };
    }
  }, [findRoot]);

  // Verificar si dos perfiles están en el mismo cluster
  const areConnected = useCallback((profileId1, profileId2) => {
    return findRoot(profileId1) === findRoot(profileId2);
  }, [findRoot]);

  // Formar clusters basado en anclas detectadas
  const formClusters = useCallback((profiles, anchors) => {
    // Reinicializar
    initialize(profiles);
    
    const clusterMap = new Map();
    const profileClusterMap = new Map();
    const clusterAnchors = new Map();
    
    // Agrupar perfiles por cada ancla
    anchors.forEach(anchor => {
      const anchorProfiles = anchor.profiles;
      
      // Unir todos los perfiles de esta ancla
      for (let i = 0; i < anchorProfiles.length - 1; i++) {
        const result = union(anchorProfiles[i], anchorProfiles[i + 1], anchor);
        
        if (result.success && result.newCluster) {
          // Registrar el ancla para este cluster
          const clusterId = result.clusterId;
          if (!clusterAnchors.has(clusterId)) {
            clusterAnchors.set(clusterId, []);
          }
          
          // Evitar duplicar anclas en el mismo cluster
          const existingAnchors = clusterAnchors.get(clusterId);
          const anchorExists = existingAnchors.some(existingAnchor => 
            existingAnchor.type === anchor.type && 
            JSON.stringify(existingAnchor.data) === JSON.stringify(anchor.data)
          );
          
          if (!anchorExists) {
            existingAnchors.push(anchor);
          }
        }
      }
    });
    
    // Crear mapa de clusters finales
    profiles.forEach(profile => {
      const clusterId = findRoot(profile.id);
      
      if (!clusterMap.has(clusterId)) {
        clusterMap.set(clusterId, {
          id: clusterId,
          profiles: [],
          anchors: clusterAnchors.get(clusterId) || [],
          createdAt: new Date().toISOString()
        });
      }
      
      clusterMap.get(clusterId).profiles.push(profile);
      profileClusterMap.set(profile.id, clusterId);
    });
    
    // Filtrar clusters con solo un perfil (no son clusters reales)
    const validClusters = new Map();
    clusterMap.forEach((cluster, clusterId) => {
      if (cluster.profiles.length > 1) {
        validClusters.set(clusterId, cluster);
      }
    });
    
    setClusters(validClusters);
    setProfileToCluster(profileClusterMap);
    
    return {
      clusters: Array.from(validClusters.values()),
      profileToCluster: profileClusterMap
    };
  }, [initialize, union, findRoot]);

  // Calcular métricas de clustering
  const calculateClusterMetrics = useCallback((clusters) => {
    const totalProfiles = Array.from(clusters.values()).reduce(
      (sum, cluster) => sum + cluster.profiles.length, 0
    );
    
    const clusterSizes = Array.from(clusters.values()).map(cluster => cluster.profiles.length);
    const avgSize = totalProfiles / clusters.size || 0;
    const maxSize = Math.max(...clusterSizes, 0);
    const minSize = Math.min(...clusterSizes, 0);
    
    // Distribución por tamaño
    const sizeDistribution = {};
    clusterSizes.forEach(size => {
      sizeDistribution[size] = (sizeDistribution[size] || 0) + 1;
    });
    
    // Clusters de 3 o más perfiles
    const largeClusters = clusterSizes.filter(size => size >= 3).length;
    const largeClusterPercentage = (largeClusters / clusters.size) * 100 || 0;
    
    // Calidad del clustering (basado en distribución de anclas)
    let totalAnchorWeight = 0;
    let anchorCount = 0;
    
    Array.from(clusters.values()).forEach(cluster => {
      cluster.anchors.forEach(anchor => {
        totalAnchorWeight += anchor.confidence;
        anchorCount++;
      });
    });
    
    const avgAnchorConfidence = anchorCount > 0 ? totalAnchorWeight / anchorCount : 0;
    
    return {
      totalClusters: clusters.size,
      totalProfiles,
      avgSize: parseFloat(avgSize.toFixed(2)),
      maxSize,
      minSize,
      sizeDistribution,
      largeClusters,
      largeClusterPercentage: parseFloat(largeClusterPercentage.toFixed(1)),
      avgAnchorConfidence: parseFloat(avgAnchorConfidence.toFixed(1)),
      clusteringQuality: calculateClusteringQuality(avgAnchorConfidence, largeClusterPercentage)
    };
  }, []);

  // Calcular calidad del clustering
  const calculateClusteringQuality = (avgAnchorConfidence, largeClusterPercentage) => {
    // Fórmula personalizada para calidad: 
    // 60% peso a confianza de anclas + 40% peso a distribución de tamaños
    const confidenceScore = avgAnchorConfidence; // 0-100
    const distributionScore = Math.min(largeClusterPercentage * 2, 100); // 0-100
    
    const quality = (confidenceScore * 0.6) + (distributionScore * 0.4);
    
    if (quality >= 90) return 'Excelente';
    if (quality >= 75) return 'Buena';
    if (quality >= 60) return 'Aceptable';
    if (quality >= 40) return 'Regular';
    return 'Pobre';
  };

  // Obtener cluster de un perfil específico
  const getClusterForProfile = useCallback((profileId) => {
    const clusterId = profileToCluster.get(profileId);
    return clusterId ? clusters.get(clusterId) : null;
  }, [clusters, profileToCluster]);

  // Obtener todos los perfiles de un cluster
  const getProfilesInCluster = useCallback((clusterId) => {
    const cluster = clusters.get(clusterId);
    return cluster ? cluster.profiles : [];
  }, [clusters]);

  // Dividir cluster (útil para deshacer fusiones incorrectas)
  const splitCluster = useCallback((clusterId, profilesToSeparate) => {
    // Implementación simplificada: crear nuevo cluster para perfiles separados
    const originalCluster = clusters.get(clusterId);
    if (!originalCluster) return { success: false, error: 'Cluster no encontrado' };
    
    const remainingProfiles = originalCluster.profiles.filter(
      profile => !profilesToSeparate.includes(profile.id)
    );
    
    const newClusters = new Map(clusters);
    
    if (remainingProfiles.length > 1) {
      // Actualizar cluster original
      newClusters.set(clusterId, {
        ...originalCluster,
        profiles: remainingProfiles
      });
    } else {
      // Eliminar cluster original si queda solo un perfil
      newClusters.delete(clusterId);
    }
    
    if (profilesToSeparate.length > 1) {
      // Crear nuevo cluster para perfiles separados
      const newClusterId = `split_${Date.now()}`;
      const separatedProfiles = originalCluster.profiles.filter(
        profile => profilesToSeparate.includes(profile.id)
      );
      
      newClusters.set(newClusterId, {
        id: newClusterId,
        profiles: separatedProfiles,
        anchors: [], // Sin anclas por ahora
        createdAt: new Date().toISOString(),
        splitFrom: clusterId
      });
    }
    
    setClusters(newClusters);
    
    return { success: true, newClusters: Array.from(newClusters.values()) };
  }, [clusters]);

  // Fusionar clusters manualmente
  const mergeClusters = useCallback((clusterIds, newClusterId = null) => {
    if (clusterIds.length < 2) {
      return { success: false, error: 'Se necesitan al menos 2 clusters para fusionar' };
    }
    
    const clustersToMerge = clusterIds.map(id => clusters.get(id)).filter(Boolean);
    if (clustersToMerge.length !== clusterIds.length) {
      return { success: false, error: 'Algunos clusters no fueron encontrados' };
    }
    
    // Combinar perfiles y anclas
    const allProfiles = [];
    const allAnchors = [];
    
    clustersToMerge.forEach(cluster => {
      allProfiles.push(...cluster.profiles);
      allAnchors.push(...cluster.anchors);
    });
    
    // Eliminar anclas duplicadas
    const uniqueAnchors = allAnchors.filter((anchor, index, arr) => 
      index === arr.findIndex(a => 
        a.type === anchor.type && 
        JSON.stringify(a.data) === JSON.stringify(anchor.data)
      )
    );
    
    const finalClusterId = newClusterId || clusterIds[0];
    const newClusters = new Map(clusters);
    
    // Eliminar clusters originales
    clusterIds.forEach(id => newClusters.delete(id));
    
    // Crear cluster fusionado
    newClusters.set(finalClusterId, {
      id: finalClusterId,
      profiles: allProfiles,
      anchors: uniqueAnchors,
      createdAt: new Date().toISOString(),
      mergedFrom: clusterIds
    });
    
    setClusters(newClusters);
    
    return { 
      success: true, 
      mergedCluster: newClusters.get(finalClusterId),
      newClusters: Array.from(newClusters.values())
    };
  }, [clusters]);

  // Resetear estructura
  const reset = useCallback(() => {
    parentRef.current = new Map();
    rankRef.current = new Map();
    setClusters(new Map());
    setProfileToCluster(new Map());
  }, []);

  return {
    // Datos
    clusters: Array.from(clusters.values()),
    profileToCluster,
    
    // Funciones principales
    initialize,
    formClusters,
    union,
    areConnected,
    findRoot,
    
    // Métricas
    calculateClusterMetrics,
    
    // Operaciones avanzadas
    getClusterForProfile,
    getProfilesInCluster,
    splitCluster,
    mergeClusters,
    
    // Utilidades
    reset
  };
};

export default useUnionFind;
