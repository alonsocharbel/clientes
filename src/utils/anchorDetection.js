/**
 * Utilidades para detección automática de anclas entre perfiles de clientes
 * Implementa algoritmos de normalización y comparación para diferentes tipos de datos
 */

// Normalizar texto removiendo acentos, espacios y caracteres especiales
export const normalizeText = (text) => {
  if (!text) return '';
  
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remover acentos
    .replace(/[^\w\s]/g, '') // Remover caracteres especiales excepto espacios
    .replace(/\s+/g, ' ') // Normalizar espacios múltiples
    .trim();
};

// Normalizar número de teléfono a formato E.164
export const normalizePhoneNumber = (phone) => {
  if (!phone) return null;
  
  // Remover todos los caracteres no numéricos excepto +
  let cleaned = phone.replace(/[^\d+]/g, '');
  
  // Si no empieza con +, agregar código de país por defecto basado en formato
  if (!cleaned.startsWith('+')) {
    // Detectar país por longitud y formato
    if (cleaned.length === 10 && cleaned.startsWith('55')) {
      cleaned = '+52' + cleaned; // México
    } else if (cleaned.length === 11 && cleaned.startsWith('11')) {
      cleaned = '+55' + cleaned; // Brasil
    } else if (cleaned.length === 10) {
      cleaned = '+1' + cleaned; // US/Canada
    } else if (cleaned.length === 9) {
      cleaned = '+56' + cleaned; // Chile
    }
  }
  
  return cleaned;
};

// Normalizar RFC/Tax ID removiendo espacios y caracteres especiales
export const normalizeTaxId = (taxId) => {
  if (!taxId) return null;
  
  return taxId
    .replace(/[^a-zA-Z0-9]/g, '') // Solo alfanuméricos
    .toUpperCase()
    .trim();
};

// Normalizar email a lowercase
export const normalizeEmail = (email) => {
  if (!email) return null;
  
  return email.toLowerCase().trim();
};

// Normalizar nombre completo
export const normalizeFullName = (firstName, lastName) => {
  if (!firstName) return null;
  
  const fullName = `${firstName} ${lastName || ''}`.trim();
  return normalizeText(fullName).replace(/\s+/g, '_');
};

// Generar hash de dirección normalizada
export const generateAddressHash = (address) => {
  if (!address || typeof address !== 'object') return null;
  
  const addressString = [
    address.street,
    address.neighborhood || address.colony,
    address.city,
    address.state,
    address.zipCode || address.postalCode
  ]
    .filter(Boolean)
    .map(part => normalizeText(part))
    .join('_');
    
  return addressString || null;
};

// Calcular similitud entre dos strings usando algoritmo Jaro-Winkler
export const calculateStringSimilarity = (str1, str2) => {
  if (!str1 || !str2) return 0;
  if (str1 === str2) return 100;
  
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  
  if (longer.length === 0) return 100;
  
  const editDistance = levenshteinDistance(str1, str2);
  const similarity = ((longer.length - editDistance) / longer.length) * 100;
  
  return Math.round(similarity);
};

// Algoritmo de distancia de Levenshtein
const levenshteinDistance = (str1, str2) => {
  const matrix = [];
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // Substitución
          matrix[i][j - 1] + 1,     // Inserción
          matrix[i - 1][j] + 1      // Eliminación
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
};

// Detectar anclas duras (100% confianza)
export const detectHardAnchors = (profiles) => {
  const anchors = [];
  
  // Email exacto
  const emailGroups = groupByField(profiles, 'email', normalizeEmail);
  emailGroups.forEach(group => {
    if (group.profiles.length >= 2 && group.value) {
      anchors.push({
        type: 'email',
        profiles: group.profiles.map(p => p.id),
        confidence: 100,
        data: { email: group.value }
      });
    }
  });
  
  // Teléfono normalizado
  const phoneGroups = groupByField(profiles, 'phone', normalizePhoneNumber);
  phoneGroups.forEach(group => {
    if (group.profiles.length >= 2 && group.value) {
      anchors.push({
        type: 'phone',
        profiles: group.profiles.map(p => p.id),
        confidence: 100,
        data: { phone: group.value }
      });
    }
  });
  
  // Tax ID exacto
  const taxIdGroups = groupByField(profiles, 'taxId', normalizeTaxId);
  taxIdGroups.forEach(group => {
    if (group.profiles.length >= 2 && group.value) {
      anchors.push({
        type: 'tax_id',
        profiles: group.profiles.map(p => p.id),
        confidence: 100,
        data: { taxId: group.value }
      });
    }
  });
  
  return anchors;
};

// Detectar anclas blandas (85-95% confianza)
export const detectSoftAnchors = (profiles) => {
  const anchors = [];
  
  // Hash de dirección
  const addressGroups = groupByField(profiles, 'address', generateAddressHash);
  addressGroups.forEach(group => {
    if (group.profiles.length >= 2 && group.value) {
      anchors.push({
        type: 'address_hash',
        profiles: group.profiles.map(p => p.id),
        confidence: 89,
        data: { addressHash: group.value }
      });
    }
  });
  
  // Nombre normalizado con similitud
  const nameAnchors = detectNameSimilarity(profiles);
  anchors.push(...nameAnchors);
  
  return anchors;
};

// Detectar similitud de nombres
const detectNameSimilarity = (profiles, threshold = 85) => {
  const anchors = [];
  const normalizedNames = profiles.map(profile => ({
    id: profile.id,
    profile,
    normalizedName: normalizeFullName(profile.name, profile.lastName)
  })).filter(item => item.normalizedName);
  
  // Comparar todos contra todos
  for (let i = 0; i < normalizedNames.length; i++) {
    const group = [normalizedNames[i]];
    
    for (let j = i + 1; j < normalizedNames.length; j++) {
      const similarity = calculateStringSimilarity(
        normalizedNames[i].normalizedName,
        normalizedNames[j].normalizedName
      );
      
      if (similarity >= threshold) {
        group.push(normalizedNames[j]);
      }
    }
    
    if (group.length >= 2) {
      anchors.push({
        type: 'name_normalized',
        profiles: group.map(item => item.id),
        confidence: Math.min(threshold + 10, 95),
        data: { normalizedName: group[0].normalizedName }
      });
    }
  }
  
  return anchors;
};

// Agrupar perfiles por campo normalizado
const groupByField = (profiles, field, normalizer) => {
  const groups = new Map();
  
  profiles.forEach(profile => {
    const rawValue = getNestedValue(profile, field);
    const normalizedValue = normalizer ? normalizer(rawValue) : rawValue;
    
    if (normalizedValue) {
      if (!groups.has(normalizedValue)) {
        groups.set(normalizedValue, {
          value: normalizedValue,
          profiles: []
        });
      }
      groups.get(normalizedValue).profiles.push(profile);
    }
  });
  
  return Array.from(groups.values()).filter(group => group.profiles.length >= 2);
};

// Obtener valor anidado de objeto (ej: 'address.street')
const getNestedValue = (obj, path) => {
  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : undefined;
  }, obj);
};

// Detectar todas las anclas (duras + blandas)
export const detectAllAnchors = (profiles) => {
  if (!profiles || profiles.length < 2) return [];
  
  const hardAnchors = detectHardAnchors(profiles);
  const softAnchors = detectSoftAnchors(profiles);
  
  return [...hardAnchors, ...softAnchors];
};

// Validar la calidad de un ancla
export const validateAnchorQuality = (anchor, profiles) => {
  const validation = {
    isValid: true,
    issues: [],
    score: anchor.confidence
  };
  
  // Verificar que el ancla conecte al menos 2 perfiles
  if (anchor.profiles.length < 2) {
    validation.isValid = false;
    validation.issues.push('Ancla debe conectar al menos 2 perfiles');
    validation.score = 0;
  }
  
  // Verificar que los perfiles existan
  const profileIds = profiles.map(p => p.id);
  const invalidProfiles = anchor.profiles.filter(id => !profileIds.includes(id));
  if (invalidProfiles.length > 0) {
    validation.isValid = false;
    validation.issues.push(`Perfiles no encontrados: ${invalidProfiles.join(', ')}`);
    validation.score -= 20;
  }
  
  // Verificar confianza mínima
  if (anchor.confidence < 80) {
    validation.issues.push('Confianza muy baja');
    validation.score -= 10;
  }
  
  // Verificar datos del ancla
  if (!anchor.data || Object.keys(anchor.data).length === 0) {
    validation.issues.push('Datos del ancla vacíos');
    validation.score -= 15;
  }
  
  validation.score = Math.max(0, Math.min(100, validation.score));
  
  return validation;
};

// Obtener estadísticas de detección de anclas
export const getAnchorDetectionStats = (anchors) => {
  const stats = {
    total: anchors.length,
    byType: {},
    avgConfidence: 0,
    hardAnchors: 0,
    softAnchors: 0
  };
  
  const hardTypes = ['email', 'phone', 'tax_id', 't1pagos_fingerprint', 'pos_loyalty', 'bank_account'];
  
  anchors.forEach(anchor => {
    // Contar por tipo
    stats.byType[anchor.type] = (stats.byType[anchor.type] || 0) + 1;
    
    // Contar duras vs blandas
    if (hardTypes.includes(anchor.type)) {
      stats.hardAnchors++;
    } else {
      stats.softAnchors++;
    }
  });
  
  // Calcular confianza promedio
  if (anchors.length > 0) {
    const totalConfidence = anchors.reduce((sum, anchor) => sum + anchor.confidence, 0);
    stats.avgConfidence = Math.round(totalConfidence / anchors.length);
  }
  
  return stats;
};

export default {
  normalizeText,
  normalizePhoneNumber,
  normalizeTaxId,
  normalizeEmail,
  normalizeFullName,
  generateAddressHash,
  calculateStringSimilarity,
  detectHardAnchors,
  detectSoftAnchors,
  detectAllAnchors,
  validateAnchorQuality,
  getAnchorDetectionStats
};
