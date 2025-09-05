/**
 * Utilidades para formación de clusters usando algoritmo Union-Find
 * Implementa clustering inteligente basado en anclas detectadas
 */

/**
 * Clase Union-Find optimizada para clustering de perfiles
 */
class UnionFindClusterer {
  constructor() {
    this.parent = new Map();
    this.rank = new Map();
    this.clusterAnchors = new Map();
    this.clusterMetadata = new Map();
  }

  // Inicializar estructura para un conjunto de perfiles
  initialize(profiles) {
    this.parent.clear();
    this.rank.clear();
    this.clusterAnchors.clear();
    this.clusterMetadata.clear();

    profiles.forEach(profile => {
      this.parent.set(profile.id, profile.id);
      this.rank.set(profile.id, 0);
      this.clusterMetadata.set(profile.id, {
        profiles: [profile],
        anchors: [],
        createdAt: new Date().toISOString()
      });
    });
  }

  // Encontrar raíz con compresión de camino
  find(profileId) {
    if (!this.parent.has(profileId)) {
      this.parent.set(profileId, profileId);
      this.rank.set(profileId, 0);
      return profileId;
    }

    if (this.parent.get(profileId) !== profileId) {
      // Compresión de camino
      this.parent.set(profileId, this.find(this.parent.get(profileId)));
    }

    return this.parent.get(profileId);
  }

  // Unir dos perfiles en el mismo cluster
  union(profileId1, profileId2, anchor) {
    const root1 = this.find(profileId1);
    const root2 = this.find(profileId2);

    if (root1 === root2) {
      // Ya están en el mismo cluster, solo agregar el ancla
      this.addAnchorToCluster(root1, anchor);
      return { success: true, newCluster: false, clusterId: root1 };
    }

    // Union por rango
    const rank1 = this.rank.get(root1);
    const rank2 = this.rank.get(root2);
    let newRoot;

    if (rank1 < rank2) {
      this.parent.set(root1, root2);
      newRoot = root2;
      this.mergeClusterMetadata(root2, root1);
    } else if (rank1 > rank2) {
      this.parent.set(root2, root1);
      newRoot = root1;
      this.mergeClusterMetadata(root1, root2);
    } else {
      this.parent.set(root2, root1);
      this.rank.set(root1, rank1 + 1);
      newRoot = root1;
      this.mergeClusterMetadata(root1, root2);
    }

    this.addAnchorToCluster(newRoot, anchor);
    return { success: true, newCluster: true, clusterId: newRoot };
  }

  // Agregar ancla a un cluster
  addAnchorToCluster(clusterId, anchor) {
    const metadata = this.clusterMetadata.get(clusterId);
    if (metadata) {
      // Evitar duplicar anclas
      const exists = metadata.anchors.some(existingAnchor =>
        existingAnchor.type === anchor.type &&
        JSON.stringify(existingAnchor.data) === JSON.stringify(anchor.data)
      );

      if (!exists) {
        metadata.anchors.push(anchor);
      }
    }
  }

  // Fusionar metadata de clusters
  mergeClusterMetadata(keepId, removeId) {
    const keepMetadata = this.clusterMetadata.get(keepId);
    const removeMetadata = this.clusterMetadata.get(removeId);

    if (keepMetadata && removeMetadata) {
      // Combinar perfiles
      keepMetadata.profiles.push(...removeMetadata.profiles);

      // Combinar anclas sin duplicar
      removeMetadata.anchors.forEach(anchor => {
        const exists = keepMetadata.anchors.some(existingAnchor =>
          existingAnchor.type === anchor.type &&
          JSON.stringify(existingAnchor.data) === JSON.stringify(anchor.data)
        );

        if (!exists) {
          keepMetadata.anchors.push(anchor);
        }
      });

      // Mantener la fecha más antigua
      if (new Date(removeMetadata.createdAt) < new Date(keepMetadata.createdAt)) {
        keepMetadata.createdAt = removeMetadata.createdAt;
      }
    }

    this.clusterMetadata.delete(removeId);
  }

  // Obtener todos los clusters válidos (2+ perfiles)
  getClusters() {
    const clusters = new Map();
    const processedRoots = new Set();

    this.parent.forEach((_, profileId) => {
      const root = this.find(profileId);

      if (!processedRoots.has(root)) {
        processedRoots.add(root);
        const metadata = this.clusterMetadata.get(root);

        if (metadata && metadata.profiles.length >= 2) {
          clusters.set(root, {
            id: root,
            profiles: metadata.profiles,
            anchors: metadata.anchors,
            createdAt: metadata.createdAt,
            score: this.calculateClusterScore(metadata)
          });
        }
      }
    });

    return Array.from(clusters.values());
  }

  // Calcular score de calidad del cluster
  calculateClusterScore(metadata) {
    if (!metadata.anchors.length) return 0;

    let totalScore = 0;
    let anchorWeight = 0;

    metadata.anchors.forEach(anchor => {
      totalScore += anchor.confidence;
      anchorWeight += 1;
    });

    const avgAnchorScore = totalScore / anchorWeight;

    // Bonus por múltiples anclas
    const anchorBonus = Math.min(metadata.anchors.length * 5, 20);

    // Penalty por clusters muy grandes (posibles falsos positivos)
    const sizePenalty = metadata.profiles.length > 4 ? (metadata.profiles.length - 4) * 2 : 0;

    return Math.min(100, Math.max(0, avgAnchorScore + anchorBonus - sizePenalty));
  }
}

// Función principal para formar clusters
export const formClusters = (profiles, anchors) => {
  const clusterer = new UnionFindClusterer();
  clusterer.initialize(profiles);

  // Procesar anclas en orden de confianza (mayor a menor)
  const sortedAnchors = [...anchors].sort((a, b) => b.confidence - a.confidence);

  sortedAnchors.forEach(anchor => {
    if (anchor.profiles.length >= 2) {
      // Unir todos los perfiles de esta ancla
      const baseProfile = anchor.profiles[0];
      for (let i = 1; i < anchor.profiles.length; i++) {
        clusterer.union(baseProfile, anchor.profiles[i], anchor);
      }
    }
  });

  const clusters = clusterer.getClusters();

  return {
    clusters,
    metrics: calculateClusteringMetrics(clusters, profiles)
  };
};

// Calcular métricas de clustering
export const calculateClusteringMetrics = (clusters, allProfiles) => {
  const totalProfiles = allProfiles.length;
  const clusteredProfiles = clusters.reduce((sum, cluster) => sum + cluster.profiles.length, 0);

  const clusterSizes = clusters.map(cluster => cluster.profiles.length);
  const avgClusterSize = clusteredProfiles > 0 ? clusteredProfiles / clusters.length : 0;

  const sizeDistribution = {};
  clusterSizes.forEach(size => {
    sizeDistribution[size] = (sizeDistribution[size] || 0) + 1;
  });

  const largeClusters = clusterSizes.filter(size => size >= 3).length;
  const largeClusterPercentage = clusters.length > 0 ? (largeClusters / clusters.length) * 100 : 0;

  // Calidad promedio basada en scores
  const avgQuality = clusters.length > 0
    ? clusters.reduce((sum, cluster) => sum + cluster.score, 0) / clusters.length
    : 0;

  return {
    totalClusters: clusters.length,
    totalProfiles,
    clusteredProfiles,
    singletonProfiles: totalProfiles - clusteredProfiles,
    avgClusterSize: parseFloat(avgClusterSize.toFixed(2)),
    maxClusterSize: Math.max(...clusterSizes, 0),
    minClusterSize: Math.min(...clusterSizes, 0),
    sizeDistribution,
    largeClusters,
    largeClusterPercentage: parseFloat(largeClusterPercentage.toFixed(1)),
    avgQuality: parseFloat(avgQuality.toFixed(1)),
    clusteringEfficiency: totalProfiles > 0 ? (clusteredProfiles / totalProfiles) * 100 : 0
  };
};

// Validar la calidad de un cluster
export const validateClusterQuality = (cluster) => {
  const validation = {
    isValid: true,
    issues: [],
    score: cluster.score || 0,
    recommendations: []
  };

  // Verificar tamaño mínimo
  if (cluster.profiles.length < 2) {
    validation.isValid = false;
    validation.issues.push('Cluster debe tener al menos 2 perfiles');
  }

  // Verificar que tiene anclas
  if (!cluster.anchors || cluster.anchors.length === 0) {
    validation.isValid = false;
    validation.issues.push('Cluster debe tener al menos un ancla');
  }

  // Verificar calidad de anclas
  const lowQualityAnchors = cluster.anchors?.filter(anchor => anchor.confidence < 80) || [];
  if (lowQualityAnchors.length > 0) {
    validation.issues.push(`${lowQualityAnchors.length} ancla(s) con baja confianza`);
    validation.recommendations.push('Revisar anclas con confianza < 80%');
  }

  // Verificar tamaño del cluster
  if (cluster.profiles.length > 5) {
    validation.recommendations.push('Cluster grande - revisar para posibles falsos positivos');
    validation.score -= 5;
  }

  // Verificar diversidad de anclas
  const anchorTypes = new Set(cluster.anchors?.map(anchor => anchor.type) || []);
  if (anchorTypes.size === 1) {
    validation.recommendations.push('Solo un tipo de ancla - buscar anclas adicionales');
  }

  // Verificar tiene al menos una ancla dura
  const hardAnchorTypes = ['email', 'phone', 'tax_id', 't1pagos_fingerprint', 'pos_loyalty', 'bank_account'];
  const hasHardAnchor = cluster.anchors?.some(anchor => hardAnchorTypes.includes(anchor.type));
  if (!hasHardAnchor) {
    validation.issues.push('Cluster solo tiene anclas blandas');
    validation.score -= 10;
  }

  validation.score = Math.max(0, Math.min(100, validation.score));

  return validation;
};

// Detectar posibles clusters problemáticos
export const detectProblematicClusters = (clusters) => {
  const problems = [];

  clusters.forEach(cluster => {
    const validation = validateClusterQuality(cluster);

    if (!validation.isValid) {
      problems.push({
        clusterId: cluster.id,
        type: 'invalid',
        issues: validation.issues,
        severity: 'high'
      });
    }

    if (cluster.profiles.length > 6) {
      problems.push({
        clusterId: cluster.id,
        type: 'oversized',
        issues: [`Cluster muy grande: ${cluster.profiles.length} perfiles`],
        severity: 'medium'
      });
    }

    if (validation.score < 70) {
      problems.push({
        clusterId: cluster.id,
        type: 'low_quality',
        issues: [`Score bajo: ${validation.score}%`],
        severity: 'medium'
      });
    }
  });

  return problems;
};

// Optimizar clusters existentes
export const optimizeClusters = (clusters) => {
  return clusters.map(cluster => {
    const optimized = { ...cluster };

    // Filtrar anclas duplicadas
    const uniqueAnchors = [];
    const seen = new Set();

    cluster.anchors?.forEach(anchor => {
      const key = `${anchor.type}-${JSON.stringify(anchor.data)}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueAnchors.push(anchor);
      }
    });

    optimized.anchors = uniqueAnchors;

    // Recalcular score
    optimized.score = calculateClusterScore({
      profiles: cluster.profiles,
      anchors: uniqueAnchors
    });

    return optimized;
  });
};

// Función helper para calcular score (duplicada de la clase para uso externo)
const calculateClusterScore = (metadata) => {
  if (!metadata.anchors?.length) return 0;

  let totalScore = 0;
  let anchorWeight = 0;

  metadata.anchors.forEach(anchor => {
    totalScore += anchor.confidence;
    anchorWeight += 1;
  });

  const avgAnchorScore = totalScore / anchorWeight;
  const anchorBonus = Math.min(metadata.anchors.length * 5, 20);
  const sizePenalty = metadata.profiles.length > 4 ? (metadata.profiles.length - 4) * 2 : 0;

  return Math.min(100, Math.max(0, avgAnchorScore + anchorBonus - sizePenalty));
};

export default {
  UnionFindClusterer,
  formClusters,
  calculateClusteringMetrics,
  validateClusterQuality,
  detectProblematicClusters,
  optimizeClusters
};
