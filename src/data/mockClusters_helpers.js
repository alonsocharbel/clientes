// Funciones helper
export const getClusterStats = () => {
  try {
    if (!mockClusters || !Array.isArray(mockClusters)) {
      return {
        total: 0,
        fusionable: 0,
        blocked: 0,
        highValue: 0,
        merged: 0
      };
    }

    const total = mockClusters.length;
    const fusionable = mockClusters.filter(c => c && c.status === 'fusionable').length;
    const blocked = mockClusters.filter(c => c && c.status === 'blocked').length;
    const highValue = mockClusters.filter(c => c && c.combinedLTV && c.combinedLTV > 50000).length;
    
    return {
      total,
      fusionable,
      blocked,
      highValue,
      merged: mockClusters.filter(c => c && c.status === 'merged').length
    };
  } catch (err) {
    console.error('Error calculating cluster stats:', err);
    return {
      total: 0,
      fusionable: 0,
      blocked: 0,
      highValue: 0,
      merged: 0
    };
  }
};

export const getClusterById = (id) => {
  try {
    if (!mockClusters || !Array.isArray(mockClusters)) {
      return null;
    }
    return mockClusters.find(cluster => cluster && cluster.id === id) || null;
  } catch (err) {
    console.error('Error getting cluster by id:', err);
    return null;
  }
};

export const getProfilesByCluster = (clusterId) => {
  try {
    const cluster = getClusterById(clusterId);
    return cluster && cluster.profiles ? cluster.profiles : [];
  } catch (err) {
    console.error('Error getting profiles by cluster:', err);
    return [];
  }
};

export const getAnchorsByCluster = (clusterId) => {
  try {
    const cluster = getClusterById(clusterId);
    return cluster && cluster.anchors ? cluster.anchors : [];
  } catch (err) {
    console.error('Error getting anchors by cluster:', err);
    return [];
  }
};
