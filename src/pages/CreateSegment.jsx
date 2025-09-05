// Crear Segmento Personalizado - Página para crear segmentos desde cero
import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSegments } from '../hooks/useSegments';
import { useT1QL } from '../hooks/useT1QL';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import T1QLEditor from '../components/segments/T1QLEditor';

const CreateSegment = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // For editing existing segments
  const { getSegment, createSegment, updateSegment } = useSegments();
  
  const isEditing = Boolean(id);
  const existingSegment = isEditing ? getSegment(parseInt(id)) : null;

  const [formData, setFormData] = useState({
    name: existingSegment?.name || '',
    description: existingSegment?.description || '',
    query: existingSegment?.query || 'FROM customers WHERE ',
    type: existingSegment?.type || 'automatic',
    color: existingSegment?.color || '#3B82F6'
  });

  const [currentStep, setCurrentStep] = useState(1); // 1: Basic Info, 2: Query Builder, 3: Review
  const [isQueryValid, setIsQueryValid] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [errors, setErrors] = useState({});

  // Validate form data
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'El nombre del segmento es requerido';
    }
    
    if (formData.name.length > 100) {
      newErrors.name = 'El nombre no puede exceder 100 caracteres';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'La descripción es requerida';
    }
    
    if (!isQueryValid) {
      newErrors.query = 'La consulta T1QL debe ser válida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsCreating(true);
    try {
      let result;
      
      if (isEditing) {
        result = await updateSegment(existingSegment.id, formData);
        navigate(`/segments/${existingSegment.id}`);
      } else {
        result = await createSegment(formData);
        navigate(`/segments/${result.id}`);
      }
    } catch (error) {
      alert('Error guardando segmento: ' + error.message);
    } finally {
      setIsCreating(false);
    }
  };

  // Handle query changes
  const handleQueryChange = (query) => {
    setFormData(prev => ({ ...prev, query }));
  };

  const handleQueryValidation = (isValid) => {
    setIsQueryValid(isValid);
  };

  // Render step 1: Basic Information
  const renderBasicInfo = () => (
    <div className="create-step">
      <div className="step-header">
        <h2 className="text-xl font-bold text-gray-900">Información básica</h2>
        <p className="text-gray-600">Define el nombre y propósito de tu segmento</p>
      </div>

      <div className="step-content space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre del segmento *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Ej: VIP Clientes México"
            className="form-input"
          />
          {errors.name && (
            <p className="text-red-600 text-sm mt-1">{errors.name}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Descripción *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Describe el propósito y criterios de este segmento"
            className="form-input"
            rows={3}
          />
          {errors.description && (
            <p className="text-red-600 text-sm mt-1">{errors.description}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tipo de segmento
          </label>
          <div className="space-y-3">
            <label className="flex items-start">
              <input
                type="radio"
                name="segmentType"
                value="automatic"
                checked={formData.type === 'automatic'}
                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                className="mt-1 mr-3"
              />
              <div>
                <div className="font-medium">Automático</div>
                <div className="text-sm text-gray-600">
                  Se actualiza automáticamente cuando los clientes cumplen los criterios
                </div>
              </div>
            </label>
            
            <label className="flex items-start">
              <input
                type="radio"
                name="segmentType"
                value="manual"
                checked={formData.type === 'manual'}
                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                className="mt-1 mr-3"
              />
              <div>
                <div className="font-medium">Manual</div>
                <div className="text-sm text-gray-600">
                  Lista fija de clientes que se actualiza manualmente
                </div>
              </div>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Color del segmento
          </label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={formData.color}
              onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
              className="w-10 h-10 border border-gray-300 rounded cursor-pointer"
            />
            <span className="text-sm text-gray-600">
              Usado para identificar visualmente el segmento
            </span>
          </div>
        </div>
      </div>

      <div className="step-actions">
        <Button
          variant="secondary"
          onClick={() => navigate('/segments')}
        >
          Cancelar
        </Button>
        <Button
          variant="primary"
          onClick={() => setCurrentStep(2)}
          disabled={!formData.name.trim() || !formData.description.trim()}
        >
          Siguiente: Criterios
        </Button>
      </div>
    </div>
  );

  // Render step 2: Query Builder
  const renderQueryBuilder = () => (
    <div className="create-step">
      <div className="step-header">
        <h2 className="text-xl font-bold text-gray-900">Criterios de segmentación</h2>
        <p className="text-gray-600">Define qué clientes pertenecen a este segmento</p>
      </div>

      <div className="step-content">
        <T1QLEditor
          initialQuery={formData.query}
          onQueryChange={handleQueryChange}
          onValidationChange={handleQueryValidation}
        />
        
        {errors.query && (
          <p className="text-red-600 text-sm mt-2">{errors.query}</p>
        )}
      </div>

      <div className="step-actions">
        <Button
          variant="secondary"
          onClick={() => setCurrentStep(1)}
        >
          Anterior
        </Button>
        <Button
          variant="primary"
          onClick={() => setCurrentStep(3)}
          disabled={!isQueryValid}
        >
          Siguiente: Revisar
        </Button>
      </div>
    </div>
  );

  // Render step 3: Review
  const renderReview = () => (
    <div className="create-step">
      <div className="step-header">
        <h2 className="text-xl font-bold text-gray-900">Revisar y crear</h2>
        <p className="text-gray-600">Confirma los detalles antes de crear el segmento</p>
      </div>

      <div className="step-content">
        <div className="review-section">
          <h3 className="font-semibold text-gray-900 mb-3">Información básica</h3>
          <div className="review-item">
            <span className="review-label">Nombre:</span>
            <span className="review-value">{formData.name}</span>
          </div>
          <div className="review-item">
            <span className="review-label">Descripción:</span>
            <span className="review-value">{formData.description}</span>
          </div>
          <div className="review-item">
            <span className="review-label">Tipo:</span>
            <span className="review-value">
              {formData.type === 'automatic' ? 'Automático' : 'Manual'}
            </span>
          </div>
          <div className="review-item">
            <span className="review-label">Color:</span>
            <div className="flex items-center gap-2">
              <div 
                className="w-4 h-4 rounded border"
                style={{ backgroundColor: formData.color }}
              ></div>
              <span className="review-value">{formData.color}</span>
            </div>
          </div>
        </div>

        <div className="review-section">
          <h3 className="font-semibold text-gray-900 mb-3">Consulta T1QL</h3>
          <div className="query-review">
            <pre className="text-sm bg-gray-50 p-3 rounded border">
              {formData.query}
            </pre>
          </div>
        </div>

        <div className="preview-warning">
          <div className="flex items-start">
            <svg className="w-5 h-5 text-blue-500 mt-0.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <h4 className="text-sm font-medium text-blue-800">¿Listo para crear?</h4>
              <p className="text-sm text-blue-700 mt-1">
                Una vez creado, el segmento comenzará a evaluar clientes según los criterios definidos.
                {formData.type === 'automatic' && ' Se actualizará automáticamente.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="step-actions">
        <Button
          variant="secondary"
          onClick={() => setCurrentStep(2)}
          disabled={isCreating}
        >
          Anterior
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={isCreating}
        >
          {isCreating 
            ? (isEditing ? 'Actualizando...' : 'Creando...') 
            : (isEditing ? 'Actualizar segmento' : 'Crear segmento')
          }
        </Button>
      </div>
    </div>
  );

  // Progress indicator
  const ProgressIndicator = () => (
    <div className="progress-indicator">
      <div className="progress-steps">
        {[1, 2, 3].map(step => (
          <div key={step} className="progress-step">
            <div className={`step-circle ${currentStep >= step ? 'active' : ''}`}>
              {currentStep > step ? '✓' : step}
            </div>
            <div className="step-label">
              {step === 1 && 'Información'}
              {step === 2 && 'Criterios'}
              {step === 3 && 'Revisar'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (isEditing && !existingSegment) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-4xl text-gray-400">❌</span>
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Segmento no encontrado</h2>
        <p className="text-gray-600 mb-4">El segmento que intentas editar no existe.</p>
        <Button variant="primary" onClick={() => navigate('/segments')}>
          Volver a segmentos
        </Button>
      </div>
    );
  }

  return (
    <div className="create-segment-page">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <button 
          onClick={() => navigate('/segments')}
          className="text-blue-600 hover:text-blue-700 text-sm"
        >
          ← Segmentos
        </button>
        {!isEditing && (
          <>
            <span className="mx-2 text-gray-400">/</span>
            <button 
              onClick={() => navigate('/segments/templates')}
              className="text-blue-600 hover:text-blue-700 text-sm"
            >
              Templates
            </button>
          </>
        )}
      </div>

      {/* Header */}
      <div className="create-header">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Editar segmento' : 'Crear segmento personalizado'}
        </h1>
        <p className="text-gray-600 mt-2">
          {isEditing 
            ? 'Modifica los criterios y configuración del segmento'
            : 'Define criterios específicos para crear un segmento único'
          }
        </p>
      </div>

      {/* Progress */}
      {!isEditing && <ProgressIndicator />}

      {/* Content */}
      <div className="create-content">
        {currentStep === 1 && renderBasicInfo()}
        {currentStep === 2 && renderQueryBuilder()}
        {currentStep === 3 && renderReview()}
      </div>
    </div>
  );
};

export default CreateSegment;