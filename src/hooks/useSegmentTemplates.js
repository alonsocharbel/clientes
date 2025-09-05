// Hook para gestión de templates de segmentos
import { useState, useCallback, useMemo } from 'react';
import { 
  segmentTemplates, 
  segmentCategories, 
  getTemplatesByCategory,
  getTemplateById,
  searchTemplates,
  getTemplatesByDifficulty
} from '../data/segmentTemplates';

export const useSegmentTemplates = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [favoritedTemplates, setFavoritedTemplates] = useState([]);

  // Filtered templates based on current filters
  const filteredTemplates = useMemo(() => {
    let templates = segmentTemplates;
    
    // Apply search filter
    if (searchTerm.trim()) {
      templates = searchTemplates(searchTerm);
    }
    
    // Apply category filter
    if (selectedCategory !== 'all') {
      templates = templates.filter(template => template.category === selectedCategory);
    }
    
    // Apply difficulty filter
    if (selectedDifficulty !== 'all') {
      templates = templates.filter(template => template.difficulty === selectedDifficulty);
    }
    
    return templates;
  }, [searchTerm, selectedCategory, selectedDifficulty]);

  // Templates grouped by category
  const templatesByCategory = useMemo(() => {
    const grouped = {};
    
    segmentCategories.forEach(category => {
      grouped[category.id] = filteredTemplates.filter(
        template => template.category === category.id
      );
    });
    
    return grouped;
  }, [filteredTemplates]);

  // Get templates for specific category
  const getTemplateByCategoryId = useCallback((categoryId) => {
    return getTemplatesByCategory(categoryId);
  }, []);

  // Get single template
  const getTemplate = useCallback((templateId) => {
    return getTemplateById(templateId);
  }, []);

  // Toggle favorite template
  const toggleFavorite = useCallback((templateId) => {
    setFavoritedTemplates(prev => 
      prev.includes(templateId)
        ? prev.filter(id => id !== templateId)
        : [...prev, templateId]
    );
  }, []);

  // Check if template is favorited
  const isFavorited = useCallback((templateId) => {
    return favoritedTemplates.includes(templateId);
  }, [favoritedTemplates]);

  // Get favorited templates
  const getFavoritedTemplates = useCallback(() => {
    return segmentTemplates.filter(template => 
      favoritedTemplates.includes(template.id)
    );
  }, [favoritedTemplates]);

  // Create segment from template
  const createSegmentFromTemplate = useCallback((templateId, customizations = {}) => {
    const template = getTemplateById(templateId);
    if (!template) return null;

    const segmentData = {
      name: customizations.name || template.name,
      description: customizations.description || template.description,
      query: customizations.query || template.query,
      type: customizations.type || 'automatic',
      color: customizations.color || template.color || '#3B82F6',
      templateId: template.id,
      templateName: template.name,
      estimatedSize: template.estimatedSize,
      useCase: template.useCase
    };

    return segmentData;
  }, []);

  // Get recommended templates based on user behavior/data
  const getRecommendedTemplates = useCallback(() => {
    // Simple recommendation logic for demo
    const recommendations = [];
    
    // Always recommend LATAM specific templates first
    const latamTemplates = getTemplatesByCategory('latam');
    recommendations.push(...latamTemplates.slice(0, 2));
    
    // Add easy e-commerce templates
    const ecommerceTemplates = getTemplatesByCategory('ecommerce');
    const easyEcommerce = ecommerceTemplates.filter(t => t.difficulty === 'easy');
    recommendations.push(...easyEcommerce.slice(0, 2));
    
    // Add retention templates
    const retentionTemplates = getTemplatesByCategory('retention');
    recommendations.push(...retentionTemplates.slice(0, 1));
    
    return recommendations.slice(0, 5); // Limit to 5 recommendations
  }, []);

  // Get popular templates (mock logic)
  const getPopularTemplates = useCallback(() => {
    // Mock popularity based on template characteristics
    return segmentTemplates
      .filter(t => ['abandoned-cart-24h', 'complete-fiscal-mx', 'repeat-buyers', 'churn-risk-90'].includes(t.id))
      .slice(0, 4);
  }, []);

  // Get templates by tags
  const getTemplatesByTag = useCallback((tag) => {
    return segmentTemplates.filter(template => 
      template.tags && template.tags.includes(tag)
    );
  }, []);

  // Get all unique tags
  const getAllTags = useCallback(() => {
    const allTags = new Set();
    segmentTemplates.forEach(template => {
      if (template.tags) {
        template.tags.forEach(tag => allTags.add(tag));
      }
    });
    return Array.from(allTags).sort();
  }, []);

  // Clear filters
  const clearFilters = useCallback(() => {
    setSelectedCategory('all');
    setSelectedDifficulty('all');
    setSearchTerm('');
  }, []);

  // Get statistics
  const getStats = useCallback(() => {
    return {
      total: segmentTemplates.length,
      byCategory: segmentCategories.map(cat => ({
        category: cat.name,
        count: getTemplatesByCategory(cat.id).length
      })),
      byDifficulty: {
        easy: getTemplatesByDifficulty('easy').length,
        medium: getTemplatesByDifficulty('medium').length,
        hard: getTemplatesByDifficulty('hard').length
      },
      favorited: favoritedTemplates.length,
      filtered: filteredTemplates.length
    };
  }, [favoritedTemplates.length, filteredTemplates.length]);

  return {
    // Data
    templates: filteredTemplates,
    categories: segmentCategories,
    templatesByCategory,
    
    // State
    selectedCategory,
    selectedDifficulty,
    searchTerm,
    favoritedTemplates,
    
    // Filters
    setSelectedCategory,
    setSelectedDifficulty,
    setSearchTerm,
    clearFilters,
    
    // Template operations
    getTemplate,
    getTemplateByCategoryId,
    createSegmentFromTemplate,
    
    // Favorites
    toggleFavorite,
    isFavorited,
    getFavoritedTemplates,
    
    // Recommendations
    getRecommendedTemplates,
    getPopularTemplates,
    
    // Tags
    getTemplatesByTag,
    getAllTags,
    
    // Statistics
    getStats,
    
    // Computed
    hasResults: filteredTemplates.length > 0,
    isFiltered: selectedCategory !== 'all' || selectedDifficulty !== 'all' || searchTerm.trim() !== '',
    resultCount: filteredTemplates.length
  };
};