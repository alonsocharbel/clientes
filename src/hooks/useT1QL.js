// Hook para gestión y validación de consultas T1QL
import { useState, useCallback, useMemo } from 'react';
import { 
  validateT1QL, 
  formatT1QL, 
  getQueryDescription,
  estimateSegmentSize,
  getT1QLSuggestions,
  evaluateT1QL
} from '../utils/t1qlParser';

export const useT1QL = (initialQuery = '') => {
  const [query, setQuery] = useState(initialQuery);
  const [isValidating, setIsValidating] = useState(false);
  const [testResults, setTestResults] = useState(null);

  // Validation results (memoized for performance)
  const validation = useMemo(() => {
    if (!query.trim()) {
      return { isValid: false, errors: [] };
    }
    return validateT1QL(query);
  }, [query]);

  // Formatted query (memoized)
  const formattedQuery = useMemo(() => {
    return formatT1QL(query);
  }, [query]);

  // Query description (memoized)
  const description = useMemo(() => {
    if (!query.trim() || !validation.isValid) {
      return '';
    }
    return getQueryDescription(query);
  }, [query, validation.isValid]);

  // Estimated segment size (memoized)
  const estimation = useMemo(() => {
    if (!query.trim() || !validation.isValid) {
      return { count: 0, percentage: 0, description: 'N/A' };
    }
    return estimateSegmentSize(query);
  }, [query, validation.isValid]);

  // Update query and maintain cursor position
  const updateQuery = useCallback((newQuery, cursorPosition = null) => {
    setQuery(newQuery);
    setTestResults(null); // Clear test results when query changes
  }, []);

  // Format current query
  const formatQuery = useCallback(() => {
    const formatted = formatT1QL(query);
    setQuery(formatted);
    return formatted;
  }, [query]);

  // Test query execution
  const testQuery = useCallback(async () => {
    if (!validation.isValid) {
      return {
        success: false,
        error: 'Query inválida - corrige los errores antes de probar'
      };
    }

    setIsValidating(true);
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const results = evaluateT1QL(query);
      const testResult = {
        success: true,
        customerCount: results.length,
        sampleCustomers: results.slice(0, 5), // Show first 5 customers
        executionTime: Math.random() * 200 + 50, // Mock execution time
        estimatedSize: estimation,
        timestamp: new Date().toISOString()
      };
      
      setTestResults(testResult);
      return testResult;
    } catch (error) {
      const errorResult = {
        success: false,
        error: error.message || 'Error ejecutando consulta'
      };
      setTestResults(errorResult);
      return errorResult;
    } finally {
      setIsValidating(false);
    }
  }, [query, validation.isValid, estimation]);

  // Get auto-complete suggestions
  const getSuggestions = useCallback((cursorPosition = 0) => {
    if (!query) return [];
    return getT1QLSuggestions(query, cursorPosition);
  }, [query]);

  // Clear query and results
  const clearQuery = useCallback(() => {
    setQuery('');
    setTestResults(null);
  }, []);

  // Load template query
  const loadTemplate = useCallback((templateQuery, templateDescription = '') => {
    setQuery(templateQuery);
    setTestResults(null);
    return {
      query: templateQuery,
      description: templateDescription || getQueryDescription(templateQuery)
    };
  }, []);

  // Validate specific query without changing current state
  const validateQuery = useCallback((queryToValidate) => {
    return validateT1QL(queryToValidate);
  }, []);

  // Get query complexity score
  const getComplexity = useCallback(() => {
    if (!query.trim()) return 'simple';
    
    const lowerQuery = query.toLowerCase();
    let complexity = 0;
    
    // Count complexity factors
    if (lowerQuery.includes(' and ')) complexity++;
    if (lowerQuery.includes(' or ')) complexity++;
    if (lowerQuery.includes('(')) complexity++;
    if (lowerQuery.includes('like')) complexity++;
    if (lowerQuery.includes('between')) complexity++;
    if (lowerQuery.includes('contains')) complexity++;
    if (lowerQuery.match(/fiscal\.|payment_methods|location\./)) complexity++;
    
    if (complexity === 0) return 'simple';
    if (complexity <= 2) return 'medium';
    return 'complex';
  }, [query]);

  // Get performance hints
  const getPerformanceHints = useCallback(() => {
    const hints = [];
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('like') && !lowerQuery.includes('index')) {
      hints.push({
        type: 'performance',
        message: 'Las consultas LIKE pueden ser lentas en datasets grandes',
        suggestion: 'Considera usar CONTAINS para búsquedas de texto'
      });
    }
    
    if (lowerQuery.includes(' or ') && lowerQuery.includes(' and ')) {
      hints.push({
        type: 'optimization',
        message: 'Consulta compleja detectada',
        suggestion: 'Usa paréntesis para clarificar la precedencia de operadores'
      });
    }
    
    if (estimation.count > 1000) {
      hints.push({
        type: 'performance',
        message: 'Segmento muy grande detectado',
        suggestion: 'Considera agregar filtros adicionales para mejor rendimiento'
      });
    }
    
    return hints;
  }, [query, estimation.count]);

  return {
    // State
    query,
    formattedQuery,
    validation,
    description,
    estimation,
    testResults,
    isValidating,
    
    // Derived state
    isValid: validation.isValid,
    hasErrors: validation.errors.length > 0,
    errorCount: validation.errors.length,
    complexity: getComplexity(),
    performanceHints: getPerformanceHints(),
    
    // Actions
    updateQuery,
    formatQuery,
    testQuery,
    getSuggestions,
    clearQuery,
    loadTemplate,
    validateQuery,
    
    // Utilities
    canExecute: validation.isValid && !isValidating,
    hasResults: testResults !== null,
    estimatedResultsText: estimation.description
  };
};