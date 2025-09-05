// Página de Templates de Segmentos - Selección de plantillas predefinidas
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSegmentTemplates } from '../../hooks/useSegmentTemplates';
import { useSegments } from '../../hooks/useSegments';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Input from '../ui/Input';

const SegmentTemplates = () => {
  const navigate = useNavigate();
  const { 
    templates,
    categories,
    templatesByCategory,
    selectedCategory,
    setSelectedCategory,
    searchTerm,
    setSearchTerm,
    getRecommendedTemplates,
    getPopularTemplates,
    toggleFavorite,
    isFavorited,
    clearFilters
  } = useSegmentTemplates();

  const { createSegment } = useSegments();

  const [isCreating, setIsCreating] = useState(false);

  // Handle template selection
  const handleUseTemplate = async (template) => {
    try {
      setIsCreating(true);
      
      // Create segment from template
      const segmentData = {
        name: template.name,
        description: template.description,
        query: template.query,
        type: 'automatic',
        color: template.color || '#3B82F6',
        templateId: template.id,
        useCase: template.useCase
      };

      const newSegment = await createSegment(segmentData);
      
      if (newSegment) {
        navigate(`/segments/${newSegment.id}`);
      }
    } catch (error) {
      alert('Error creando segmento: ' + error.message);
    } finally {
      setIsCreating(false);
    }
  };

  // Get difficulty badge variant
  const getDifficultyVariant = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'success';
      case 'medium': return 'warning';
      case 'hard': return 'error';
      default: return 'neutral';
    }
  };

  // Get difficulty label
  const getDifficultyLabel = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'Fácil';
      case 'medium': return 'Intermedio';
      case 'hard': return 'Avanzado';
      default: return difficulty;
    }
  };

  // Get category icon
  const getCategoryIcon = (categoryId) => {
    const category = categories.find(cat => cat.id === categoryId);
    return category ? category.icon : '📊';
  };

  // Template card component
  const TemplateCard = ({ template, isRecommended = false, isPopular = false }) => (
    <div className="template-card">
      <div className="template-card-header">
        <div className="flex items-start justify-between">
          <div className="template-icon">
            {template.icon || getCategoryIcon(template.category)}
          </div>
          <div className="flex items-center gap-2">
            {isRecommended && (
              <Badge variant="success" size="sm">Recomendado</Badge>
            )}
            {isPopular && (
              <Badge variant="warning" size="sm">Popular</Badge>
            )}
            <button
              onClick={() => toggleFavorite(template.id)}
              className={`heart-button ${isFavorited(template.id) ? 'active' : ''}`}
            >
              {isFavorited(template.id) ? '❤️' : '🤍'}
            </button>
          </div>
        </div>
        
        <h3 className="template-name">{template.name}</h3>
        <p className="template-description">{template.description}</p>
      </div>

      <div className="template-card-body">
        <div className="template-meta">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant={getDifficultyVariant(template.difficulty)} size="sm">
              {getDifficultyLabel(template.difficulty)}
            </Badge>
            <span className="estimated-size">{template.estimatedSize}</span>
          </div>
          
          <p className="use-case">
            <strong>Caso de uso:</strong> {template.useCase}
          </p>
          
          {template.expectedResults && (
            <p className="expected-results">
              <strong>Resultados esperados:</strong> {template.expectedResults}
            </p>
          )}
        </div>

        <div className="template-tags">
          {template.tags && template.tags.slice(0, 3).map(tag => (
            <span key={tag} className="template-tag">
              #{tag}
            </span>
          ))}
        </div>
      </div>

      <div className="template-card-footer">
        <Button
          variant="primary"
          size="sm"
          onClick={() => handleUseTemplate(template)}
          disabled={isCreating}
          className="w-full"
        >
          {isCreating ? 'Creando...' : 'Usar plantilla'}
        </Button>
      </div>
    </div>
  );

  const recommendedTemplates = getRecommendedTemplates();
  const popularTemplates = getPopularTemplates();

  return (
    <div className="templates-page">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <button 
          onClick={() => navigate('/segments')}
          className="text-blue-600 hover:text-blue-700 text-sm"
        >
          ← Segmentos
        </button>
      </div>

      {/* Header */}
      <div className="templates-header">
        <h1 className="text-2xl font-bold text-gray-900">Plantillas</h1>
        <p className="text-gray-600 mt-2">
          Crea nuevos segmentos usando plantillas personalizables diseñadas para LATAM.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="templates-filters">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Buscar plantillas por nombre, descripción o caso de uso..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="form-input"
            >
              <option value="all">Todas las categorías</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.icon} {category.name}
                </option>
              ))}
            </select>
            
            {(selectedCategory !== 'all' || searchTerm) && (
              <Button variant="ghost" onClick={clearFilters}>
                Limpiar
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <Button 
          variant="outline"
          onClick={() => navigate('/segments/create/custom')}
          className="mb-6"
        >
          + Crear segmento personalizado
        </Button>
      </div>

      {/* Recommended Templates */}
      {recommendedTemplates.length > 0 && !searchTerm && selectedCategory === 'all' && (
        <div className="template-section">
          <h2 className="section-title">
            ⭐ Recomendado para ti
          </h2>
          <div className="templates-grid">
            {recommendedTemplates.map(template => (
              <TemplateCard 
                key={`rec-${template.id}`}
                template={template}
                isRecommended={true}
              />
            ))}
          </div>
        </div>
      )}

      {/* Popular Templates */}
      {popularTemplates.length > 0 && !searchTerm && selectedCategory === 'all' && (
        <div className="template-section">
          <h2 className="section-title">
            🔥 Más populares
          </h2>
          <div className="templates-grid">
            {popularTemplates.map(template => (
              <TemplateCard 
                key={`pop-${template.id}`}
                template={template}
                isPopular={true}
              />
            ))}
          </div>
        </div>
      )}

      {/* Templates by Category */}
      {selectedCategory === 'all' ? (
        // Show all categories
        categories.map(category => {
          const categoryTemplates = templatesByCategory[category.id] || [];
          if (categoryTemplates.length === 0) return null;

          return (
            <div key={category.id} className="template-section">
              <h2 className="section-title">
                {category.icon} {category.name}
              </h2>
              <p className="section-description">{category.description}</p>
              
              <div className="templates-grid">
                {categoryTemplates.map(template => (
                  <TemplateCard 
                    key={template.id}
                    template={template}
                  />
                ))}
              </div>
            </div>
          );
        })
      ) : (
        // Show selected category
        <div className="template-section">
          {(() => {
            const category = categories.find(cat => cat.id === selectedCategory);
            const categoryTemplates = templatesByCategory[selectedCategory] || [];
            
            return (
              <>
                <h2 className="section-title">
                  {category?.icon} {category?.name}
                </h2>
                <p className="section-description">{category?.description}</p>
                
                {categoryTemplates.length === 0 ? (
                  <div className="empty-state">
                    <p>No hay plantillas disponibles en esta categoría.</p>
                  </div>
                ) : (
                  <div className="templates-grid">
                    {categoryTemplates.map(template => (
                      <TemplateCard 
                        key={template.id}
                        template={template}
                      />
                    ))}
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}

      {/* Empty state for search */}
      {searchTerm && templates.length === 0 && (
        <div className="empty-state">
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl text-gray-400">🔍</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No se encontraron plantillas
            </h3>
            <p className="text-gray-600 mb-4">
              Intenta con otros términos de búsqueda o explora las categorías disponibles.
            </p>
            <Button variant="ghost" onClick={clearFilters}>
              Ver todas las plantillas
            </Button>
          </div>
        </div>
      )}

      {/* Loading overlay */}
      {isCreating && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6">
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-3"></div>
              <span>Creando segmento...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SegmentTemplates;