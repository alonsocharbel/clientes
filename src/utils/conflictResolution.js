/**
 * Utilidades para resolución de conflictos entre perfiles durante la fusión
 * Implementa algoritmos de selección inteligente y consolidación de datos
 */

// Tipos de conflictos posibles
export const CONFLICT_TYPES = {
  DIFFERENT_VALUES: 'different_values',
  MISSING_DATA: 'missing_data',
  FORMAT_MISMATCH: 'format_mismatch',
  BUSINESS_LOGIC: 'business_logic'
};

// Estrategias de resolución
export const RESOLUTION_STRATEGIES = {
  PREFER_COMPLETE: 'prefer_complete',      // Preferir valor más completo
  PREFER_RECENT: 'prefer_recent',          // Preferir perfil más reciente
  PREFER_HIGH_LTV: 'prefer_high_ltv',      // Preferir perfil con mayor LTV
  PREFER_CANONICAL: 'prefer_canonical',     // Preferir perfil canónico (más antiguo)
  MANUAL: 'manual'                         // Requiere intervención manual
};

// Detectar conflictos entre perfiles
export const detectConflicts = (profiles) => {
  if (!profiles || profiles.length < 2) return {};

  const conflicts = {};
  
  // Campos a verificar
  const fieldsToCheck = [
    'email',
    'phone', 
    'name',
    'lastName',
    'country',
    'taxId',
    'birthDate',
    'gender',
    'preferredLanguage'
  ];

  fieldsToCheck.forEach(field => {
    const values = profiles
      .map(profile => getFieldValue(profile, field))
      .filter(value => value !== null && value !== undefined && value !== '');

    if (values.length === 0) return; // No hay datos para este campo

    const uniqueValues = [...new Set(values.map(v => normalizeForComparison(v)))];
    
    if (uniqueValues.length > 1) {
      // Hay conflicto - diferentes valores
      conflicts[field] = {
        type: CONFLICT_TYPES.DIFFERENT_VALUES,
        field,
        values: uniqueValues,
        profiles: profiles.filter(p => {
          const value = getFieldValue(p, field);
          return value !== null && value !== undefined && value !== '';
        }),
        originalValues: values,
        strategy: determineResolutionStrategy(field, profiles, values),
        severity: getConflictSeverity(field, uniqueValues)
      };
    }
  });

  return conflicts;
};

// Obtener valor de campo (con soporte para campos anidados)
const getFieldValue = (profile, field) => {
  const path = field.split('.');
  let value = profile;
  
  for (const key of path) {
    value = value?.[key];
    if (value === undefined || value === null) break;
  }
  
  return value;
};

// Normalizar valor para comparación
const normalizeForComparison = (value) => {
  if (typeof value === 'string') {
    return value.toLowerCase().trim();
  }
  return value;
};

// Determinar estrategia de resolución automática
const determineResolutionStrategy = (field, profiles, values) => {
  switch (field) {
    case 'email':
    case 'phone':
      // Para contacto, preferir formato más estándar
      return RESOLUTION_STRATEGIES.PREFER_COMPLETE;
    
    case 'name':
    case 'lastName':
      // Para nombres, preferir más completo
      return RESOLUTION_STRATEGIES.PREFER_COMPLETE;
    
    case 'taxId':
      // Para tax ID, preferir formato más completo
      return RESOLUTION_STRATEGIES.PREFER_COMPLETE;
    
    case 'country':
      // Para país, usar lógica de negocio
      return RESOLUTION_STRATEGIES.PREFER_HIGH_LTV;
    
    case 'birthDate':
    case 'gender':
      // Datos personales requieren revisión manual
      return RESOLUTION_STRATEGIES.MANUAL;
    
    default:
      return RESOLUTION_STRATEGIES.PREFER_COMPLETE;
  }
};

// Obtener severidad del conflicto
const getConflictSeverity = (field, values) => {
  // Campos críticos tienen alta severidad
  const criticalFields = ['email', 'phone', 'taxId'];
  if (criticalFields.includes(field)) {
    return 'high';
  }
  
  // Campos personales tienen severidad media
  const personalFields = ['name', 'lastName', 'birthDate', 'gender'];
  if (personalFields.includes(field)) {
    return 'medium';
  }
  
  return 'low';
};

// Resolver conflicto automáticamente usando estrategia
export const resolveConflictAutomatically = (conflict, profiles) => {
  const { field, strategy, values, originalValues } = conflict;
  
  switch (strategy) {
    case RESOLUTION_STRATEGIES.PREFER_COMPLETE:
      return resolveByCompleteness(field, profiles, originalValues);
    
    case RESOLUTION_STRATEGIES.PREFER_RECENT:
      return resolveByRecency(field, profiles);
    
    case RESOLUTION_STRATEGIES.PREFER_HIGH_LTV:
      return resolveByLTV(field, profiles);
    
    case RESOLUTION_STRATEGIES.PREFER_CANONICAL:
      return resolveByCanonical(field, profiles);
    
    default:
      return null; // Requiere resolución manual
  }
};

// Resolver por completitud del dato
const resolveByCompleteness = (field, profiles, values) => {
  let bestValue = null;
  let bestProfile = null;
  let maxCompleteness = 0;

  profiles.forEach(profile => {
    const value = getFieldValue(profile, field);
    if (!value) return;

    const completeness = calculateValueCompleteness(value, field);
    if (completeness > maxCompleteness) {
      maxCompleteness = completeness;
      bestValue = value;
      bestProfile = profile;
    }
  });

  return bestValue ? {
    value: bestValue,
    profileId: bestProfile.id,
    confidence: Math.min(95, 60 + maxCompleteness),
    reason: 'Valor más completo'
  } : null;
};

// Calcular completitud de un valor
const calculateValueCompleteness = (value, field) => {
  if (!value) return 0;

  let score = 0;
  const stringValue = String(value);

  // Score base por tener valor
  score += 30;

  // Score por longitud (hasta cierto límite)
  score += Math.min(stringValue.length * 2, 30);

  // Score específico por campo
  switch (field) {
    case 'email':
      if (stringValue.includes('@') && stringValue.includes('.')) score += 20;
      if (!stringValue.includes('+') && !stringValue.includes('temp')) score += 10;
      break;
    
    case 'phone':
      if (stringValue.startsWith('+')) score += 15;
      if (stringValue.replace(/\D/g, '').length >= 10) score += 15;
      break;
    
    case 'name':
      if (stringValue.includes(' ')) score += 10; // Nombre completo
      if (!/\d/.test(stringValue)) score += 10; // Sin números
      break;
    
    case 'taxId':
      if (stringValue.length >= 10) score += 20;
      if (/^[A-Z0-9]+$/.test(stringValue)) score += 10;
      break;
  }

  return Math.min(100, score);
};

// Resolver por antigüedad (perfil más reciente)
const resolveByRecency = (field, profiles) => {
  const sorted = [...profiles].sort((a, b) => 
    new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );

  const newestProfile = sorted[0];
  const value = getFieldValue(newestProfile, field);

  return value ? {
    value,
    profileId: newestProfile.id,
    confidence: 85,
    reason: 'Perfil más reciente'
  } : null;
};

// Resolver por LTV (perfil con mayor valor)
const resolveByLTV = (field, profiles) => {
  const sorted = [...profiles].sort((a, b) => (b.ltv || 0) - (a.ltv || 0));
  
  const highestLTVProfile = sorted[0];
  const value = getFieldValue(highestLTVProfile, field);

  return value ? {
    value,
    profileId: highestLTVProfile.id,
    confidence: 80,
    reason: 'Perfil con mayor LTV'
  } : null;
};

// Resolver por perfil canónico (más antiguo)
const resolveByCanonical = (field, profiles) => {
  const sorted = [...profiles].sort((a, b) => 
    new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
  );

  const oldestProfile = sorted[0];
  const value = getFieldValue(oldestProfile, field);

  return value ? {
    value,
    profileId: oldestProfile.id,
    confidence: 90,
    reason: 'Perfil canónico (más antiguo)'
  } : null;
};

// Consolidar datos de múltiples perfiles
export const consolidateProfileData = (profiles, resolutions = {}) => {
  if (!profiles || profiles.length === 0) return null;

  // Empezar con el perfil base (canónico o el primero)
  const baseProfile = findCanonicalProfile(profiles);
  const consolidated = { ...baseProfile };

  // Aplicar resoluciones manuales
  Object.entries(resolutions).forEach(([field, resolution]) => {
    if (resolution && resolution.value !== undefined) {
      setFieldValue(consolidated, field, resolution.value);
    }
  });

  // Consolidar métricas
  consolidated.combinedLTV = profiles.reduce((sum, p) => sum + (p.ltv || 0), 0);
  consolidated.totalOrders = profiles.reduce((sum, p) => sum + (p.orders || 0), 0);
  consolidated.combinedProfiles = profiles.map(p => p.id);

  // Consolidar arrays (tags, direcciones, etc.)
  consolidated.tags = consolidateArrayField(profiles, 'tags');
  consolidated.addresses = consolidateArrayField(profiles, 'addresses');

  // Consolidar fechas (más antigua para creación, más reciente para última actividad)
  const creationDates = profiles.map(p => p.createdAt).filter(Boolean);
  if (creationDates.length > 0) {
    consolidated.createdAt = creationDates.sort()[0]; // Más antigua
  }

  const lastOrderDates = profiles.map(p => p.lastOrderDate).filter(Boolean);
  if (lastOrderDates.length > 0) {
    consolidated.lastOrderDate = lastOrderDates.sort().reverse()[0]; // Más reciente
  }

  return consolidated;
};

// Encontrar perfil canónico (más antiguo)
const findCanonicalProfile = (profiles) => {
  return profiles.reduce((oldest, current) => {
    const oldestDate = new Date(oldest.createdAt || 0);
    const currentDate = new Date(current.createdAt || 0);
    return currentDate < oldestDate ? current : oldest;
  });
};

// Establecer valor de campo (con soporte para campos anidados)
const setFieldValue = (object, field, value) => {
  const path = field.split('.');
  let current = object;
  
  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i];
    if (!(key in current) || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key];
  }
  
  current[path[path.length - 1]] = value;
};

// Consolidar campos de array
const consolidateArrayField = (profiles, field) => {
  const allItems = [];
  
  profiles.forEach(profile => {
    const items = getFieldValue(profile, field);
    if (Array.isArray(items)) {
      allItems.push(...items);
    }
  });

  // Eliminar duplicados (comparación simple por JSON)
  const uniqueItems = [];
  const seen = new Set();

  allItems.forEach(item => {
    const key = typeof item === 'object' ? JSON.stringify(item) : String(item);
    if (!seen.has(key)) {
      seen.add(key);
      uniqueItems.push(item);
    }
  });

  return uniqueItems;
};

// Validar resultado de consolidación
export const validateConsolidation = (consolidated, originalProfiles) => {
  const validation = {
    isValid: true,
    warnings: [],
    errors: []
  };

  // Verificar que se conservan datos importantes
  const criticalFields = ['email', 'phone', 'name', 'taxId'];
  
  criticalFields.forEach(field => {
    const consolidatedValue = getFieldValue(consolidated, field);
    const originalValues = originalProfiles
      .map(p => getFieldValue(p, field))
      .filter(Boolean);

    if (originalValues.length > 0 && !consolidatedValue) {
      validation.errors.push(`Campo crítico ${field} perdido en consolidación`);
      validation.isValid = false;
    }
  });

  // Verificar métricas consolidadas
  const expectedLTV = originalProfiles.reduce((sum, p) => sum + (p.ltv || 0), 0);
  if (Math.abs(consolidated.combinedLTV - expectedLTV) > 0.01) {
    validation.warnings.push('LTV consolidado no coincide con suma esperada');
  }

  const expectedOrders = originalProfiles.reduce((sum, p) => sum + (p.orders || 0), 0);
  if (consolidated.totalOrders !== expectedOrders) {
    validation.warnings.push('Total de órdenes no coincide con suma esperada');
  }

  return validation;
};

// Generar reporte de consolidación
export const generateConsolidationReport = (consolidated, originalProfiles, resolutions) => {
  const report = {
    timestamp: new Date().toISOString(),
    profilesConsolidated: originalProfiles.length,
    canonicalProfile: findCanonicalProfile(originalProfiles).id,
    conflictsResolved: Object.keys(resolutions).length,
    dataQuality: calculateDataQuality(consolidated),
    changes: []
  };

  // Documentar cambios realizados
  Object.entries(resolutions).forEach(([field, resolution]) => {
    report.changes.push({
      field,
      action: 'conflict_resolved',
      value: resolution.value,
      sourceProfile: resolution.profileId,
      reason: resolution.reason || 'Manual resolution'
    });
  });

  // Documentar consolidaciones automáticas
  report.changes.push({
    field: 'ltv',
    action: 'consolidated',
    value: consolidated.combinedLTV,
    reason: `Suma de ${originalProfiles.length} perfiles`
  });

  report.changes.push({
    field: 'orders',
    action: 'consolidated', 
    value: consolidated.totalOrders,
    reason: `Suma de ${originalProfiles.length} perfiles`
  });

  return report;
};

// Calcular calidad de datos del perfil consolidado
const calculateDataQuality = (profile) => {
  const fields = ['email', 'phone', 'name', 'taxId', 'country'];
  const filledFields = fields.filter(field => {
    const value = getFieldValue(profile, field);
    return value !== null && value !== undefined && value !== '';
  });

  const completeness = (filledFields.length / fields.length) * 100;
  
  // Factor de calidad adicional basado en formato de datos
  let qualityBonus = 0;
  
  const email = getFieldValue(profile, 'email');
  if (email && email.includes('@') && email.includes('.')) {
    qualityBonus += 10;
  }
  
  const phone = getFieldValue(profile, 'phone');
  if (phone && phone.startsWith('+')) {
    qualityBonus += 10;
  }

  return Math.min(100, completeness + qualityBonus);
};

export default {
  CONFLICT_TYPES,
  RESOLUTION_STRATEGIES,
  detectConflicts,
  resolveConflictAutomatically,
  consolidateProfileData,
  validateConsolidation,
  generateConsolidationReport
};
