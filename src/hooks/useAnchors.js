// Hook para gestión de anclas en clientes fusionables
import { useState, useCallback } from 'react';
import { anchorTypes } from '../data/mockClusters';

export const useAnchors = () => {
  const [selectedAnchorTypes, setSelectedAnchorTypes] = useState([]);

  // Obtener configuración de tipos de anclas
  const getAnchorConfig = useCallback((type) => {
    return anchorTypes[type] || null;
  }, []);

  // Obtener icono de ancla
  const getAnchorIcon = useCallback((type) => {
    const config = anchorTypes[type];
    return config ? config.icon : '🔗';
  }, []);

  // Obtener nombre de ancla
  const getAnchorName = useCallback((type) => {
    const config = anchorTypes[type];
    return config ? config.name : 'Ancla desconocida';
  }, []);

  // Verificar si es ancla dura
  const isHardAnchor = useCallback((type) => {
    const config = anchorTypes[type];
    return config ? config.type === 'hard' : false;
  }, []);

  // Verificar si es ancla blanda
  const isSoftAnchor = useCallback((type) => {
    const config = anchorTypes[type];
    return config ? config.type === 'soft' : false;
  }, []);

  // Obtener confianza de ancla
  const getAnchorConfidence = useCallback((type) => {
    const config = anchorTypes[type];
    return config ? config.confidence : 0;
  }, []);

  // Filtrar anclas por tipo
  const filterAnchorsByType = useCallback((anchors, type) => {
    if (!anchors || !Array.isArray(anchors)) return [];
    return anchors.filter(anchor => anchor && anchor.type === type);
  }, []);

  // Obtener todas las anclas duras
  const getHardAnchors = useCallback((anchors) => {
    if (!anchors || !Array.isArray(anchors)) return [];
    return anchors.filter(anchor => anchor && isHardAnchor(anchor.type));
  }, [isHardAnchor]);

  // Obtener todas las anclas blandas
  const getSoftAnchors = useCallback((anchors) => {
    if (!anchors || !Array.isArray(anchors)) return [];
    return anchors.filter(anchor => anchor && isSoftAnchor(anchor.type));
  }, [isSoftAnchor]);

  // Obtener estadísticas de anclas
  const getAnchorStats = useCallback((anchors) => {
    if (!anchors || !Array.isArray(anchors)) {
      return {
        total: 0,
        hard: 0,
        soft: 0,
        avgConfidence: 0,
        types: []
      };
    }

    const hard = getHardAnchors(anchors);
    const soft = getSoftAnchors(anchors);
    const avgConfidence = anchors.length > 0 
      ? Math.round(anchors.reduce((sum, anchor) => sum + getAnchorConfidence(anchor.type), 0) / anchors.length)
      : 0;
    
    const types = [...new Set(anchors.map(anchor => anchor.type))];

    return {
      total: anchors.length,
      hard: hard.length,
      soft: soft.length,
      avgConfidence,
      types
    };
  }, [getHardAnchors, getSoftAnchors, getAnchorConfidence]);

  // Validar anclas
  const validateAnchors = useCallback((anchors) => {
    if (!anchors || !Array.isArray(anchors)) return false;
    
    // Al menos una ancla dura requerida
    const hardAnchors = getHardAnchors(anchors);
    return hardAnchors.length > 0;
  }, [getHardAnchors]);

  return {
    // Datos
    anchorTypes,
    selectedAnchorTypes,
    
    // Funciones de configuración
    getAnchorConfig,
    getAnchorIcon,
    getAnchorName,
    getAnchorConfidence,
    
    // Funciones de validación
    isHardAnchor,
    isSoftAnchor,
    validateAnchors,
    
    // Funciones de filtrado
    filterAnchorsByType,
    getHardAnchors,
    getSoftAnchors,
    
    // Funciones de análisis
    getAnchorStats,
    
    // Funciones de control
    setSelectedAnchorTypes
  };
};

export default useAnchors;
