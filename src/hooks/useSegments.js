// Hook principal para gestión de segmentos
import { useState, useEffect, useCallback } from 'react';
import { mockSegments, getSegmentCustomers, calculateSegmentStats } from '../data/mockSegments';
import { evaluateT1QL, validateT1QL } from '../utils/t1qlParser';

export const useSegments = () => {
  const [segments, setSegments] = useState(mockSegments);
  const [loading, setLoading] = useState(false);
  const [selectedSegments, setSelectedSegments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Initialize segments with calculated stats
  useEffect(() => {
    const segmentsWithStats = mockSegments.map(segment => {
      const stats = calculateSegmentStats(segment.id);
      return {
        ...segment,
        customerCount: stats.customerCount,
        percentage: stats.percentage
      };
    });
    setSegments(segmentsWithStats);
  }, []);

  // Get single segment by ID
  const getSegment = useCallback((id) => {
    return segments.find(s => s.id === parseInt(id));
  }, [segments]);

  // Get customers for a specific segment
  const getSegmentCustomerList = useCallback((segmentId) => {
    const segment = getSegment(segmentId);
    if (!segment) return [];
    
    // For mock data, use predefined customers
    const mockCustomers = getSegmentCustomers(segmentId);
    if (mockCustomers.length > 0) {
      return mockCustomers;
    }
    
    // Fallback: evaluate T1QL query
    try {
      return evaluateT1QL(segment.query);
    } catch (error) {
      console.error('Error evaluating segment query:', error);
      return [];
    }
  }, [segments, getSegment]);

  // Create new segment
  const createSegment = useCallback(async (segmentData) => {
    setLoading(true);
    try {
      // Validate query if provided
      if (segmentData.query) {
        const validation = validateT1QL(segmentData.query);
        if (!validation.isValid) {
          throw new Error(`Query inválida: ${validation.errors[0]?.message}`);
        }
      }

      const newSegment = {
        id: Date.now(),
        ...segmentData,
        createdAt: new Date().toISOString().split('T')[0],
        createdBy: {
          name: 'Usuario Actual',
          avatar: 'UC',
          type: 'user'
        },
        status: 'active',
        lastUpdated: new Date().toISOString(),
        customerCount: 0,
        percentage: 0
      };
      
      // Calculate initial stats if query exists
      if (newSegment.query) {
        try {
          const customers = evaluateT1QL(newSegment.query);
          const totalCustomers = 12; // Mock total
          newSegment.customerCount = customers.length;
          newSegment.percentage = Math.round((customers.length / totalCustomers) * 100);
        } catch (error) {
          console.warn('Could not calculate initial segment stats:', error);
        }
      }
      
      setSegments(prev => [...prev, newSegment]);
      return newSegment;
    } catch (error) {
      console.error('Error creating segment:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update existing segment
  const updateSegment = useCallback(async (id, updates) => {
    setLoading(true);
    try {
      // Validate query if being updated
      if (updates.query) {
        const validation = validateT1QL(updates.query);
        if (!validation.isValid) {
          throw new Error(`Query inválida: ${validation.errors[0]?.message}`);
        }
      }

      setSegments(prev => prev.map(s => 
        s.id === id ? { 
          ...s, 
          ...updates, 
          lastUpdated: new Date().toISOString() 
        } : s
      ));
    } catch (error) {
      console.error('Error updating segment:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Duplicate segment
  const duplicateSegment = useCallback(async (id) => {
    const segment = getSegment(id);
    if (!segment) return null;

    const duplicatedSegment = {
      ...segment,
      id: Date.now(),
      name: `${segment.name} (copia)`,
      createdAt: new Date().toISOString().split('T')[0],
      createdBy: {
        name: 'Usuario Actual',
        avatar: 'UC',
        type: 'user'
      },
      lastUpdated: new Date().toISOString()
    };

    setSegments(prev => [...prev, duplicatedSegment]);
    return duplicatedSegment;
  }, [getSegment]);

  // Delete segment
  const deleteSegment = useCallback(async (id) => {
    const segment = getSegment(id);
    if (!segment) return;

    // Only allow deletion of user-created segments
    if (segment.createdBy.type === 'system') {
      throw new Error('No se pueden eliminar segmentos del sistema');
    }

    setSegments(prev => prev.filter(s => s.id !== id));
  }, [getSegment]);

  // Search segments
  const searchSegments = useCallback((term) => {
    if (!term.trim()) return segments;
    
    const lowerTerm = term.toLowerCase();
    return segments.filter(segment => 
      segment.name.toLowerCase().includes(lowerTerm) ||
      segment.description.toLowerCase().includes(lowerTerm) ||
      segment.createdBy.name.toLowerCase().includes(lowerTerm)
    );
  }, [segments]);

  // Get filtered segments (with search applied)
  const filteredSegments = searchSegments(searchTerm);

  // Send email to segment
  const sendEmailToSegment = useCallback(async (segmentId, emailData) => {
    const customers = getSegmentCustomerList(segmentId);
    const segment = getSegment(segmentId);
    
    // Simulate email sending with realistic delay
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    console.log(`📧 Enviando email a segmento "${segment.name}":`, {
      recipients: customers.length,
      subject: emailData.subject,
      template: emailData.template
    });
    
    setLoading(false);
    
    return {
      success: true,
      sent: customers.length,
      failed: 0,
      messageId: `email_${Date.now()}`,
      segmentName: segment.name,
      timestamp: new Date().toISOString()
    };
  }, [getSegmentCustomerList, getSegment]);

  // Create discount for segment  
  const createDiscountForSegment = useCallback(async (segmentId, discountData) => {
    const segment = getSegment(segmentId);
    const customers = getSegmentCustomerList(segmentId);
    
    // Simulate discount creation
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log(`💰 Creando descuento para segmento "${segment.name}":`, {
      code: discountData.code,
      type: discountData.type,
      value: discountData.value,
      appliedTo: customers.length
    });
    
    setLoading(false);
    
    return {
      success: true,
      discountId: `discount_${Date.now()}`,
      code: discountData.code,
      appliedTo: customers.length,
      segmentName: segment.name,
      estimatedImpact: `${customers.length} clientes elegibles`
    };
  }, [getSegment, getSegmentCustomerList]);

  // Toggle segment selection
  const toggleSegmentSelection = useCallback((segmentId) => {
    setSelectedSegments(prev => 
      prev.includes(segmentId)
        ? prev.filter(id => id !== segmentId)
        : [...prev, segmentId]
    );
  }, []);

  // Select all segments
  const selectAllSegments = useCallback(() => {
    setSelectedSegments(filteredSegments.map(s => s.id));
  }, [filteredSegments]);

  // Clear selection
  const clearSelection = useCallback(() => {
    setSelectedSegments([]);
  }, []);

  // Export segment data
  const exportSegmentData = useCallback(async (segmentId, format = 'csv') => {
    const segment = getSegment(segmentId);
    const customers = getSegmentCustomerList(segmentId);
    
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    
    console.log(`📤 Exportando segmento "${segment.name}" en formato ${format}:`, customers);
    
    setLoading(false);
    
    return {
      success: true,
      format,
      records: customers.length,
      filename: `segmento_${segment.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.${format}`,
      downloadUrl: '#' // Mock download URL
    };
  }, [getSegment, getSegmentCustomerList]);

  return {
    // State
    segments: filteredSegments,
    loading,
    selectedSegments,
    searchTerm,
    
    // Actions
    setSearchTerm,
    getSegment,
    getSegmentCustomerList,
    createSegment,
    updateSegment,
    duplicateSegment,
    deleteSegment,
    searchSegments,
    
    // Selection
    toggleSegmentSelection,
    selectAllSegments,
    clearSelection,
    
    // Operations
    sendEmailToSegment,
    createDiscountForSegment,
    exportSegmentData,
    
    // Stats
    totalSegments: segments.length,
    activeSegments: segments.filter(s => s.status === 'active').length,
    userSegments: segments.filter(s => s.createdBy.type === 'user').length
  };
};