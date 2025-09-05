// Editor T1QL Avanzado - Constructor visual + editor de texto
import React, { useState, useRef, useEffect } from 'react';
import { useT1QL } from '../../hooks/useT1QL';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

const T1QLEditor = ({ 
  initialQuery = '', 
  onQueryChange, 
  onValidationChange,
  readOnly = false 
}) => {
  const [mode, setMode] = useState('visual'); // 'visual' | 'text'
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [cursorPosition, setCursorPosition] = useState(0);
  const textareaRef = useRef(null);

  const {
    query,
    updateQuery,
    validation,
    description,
    estimation,
    testResults,
    isValidating,
    testQuery,
    getSuggestions,
    formatQuery,
    performanceHints,
    complexity
  } = useT1QL(initialQuery);

  // Notify parent of changes
  useEffect(() => {
    onQueryChange?.(query);
    onValidationChange?.(validation.isValid);
  }, [query, validation.isValid, onQueryChange, onValidationChange]);

  // Handle text area changes
  const handleTextChange = (e) => {
    const newQuery = e.target.value;
    setCursorPosition(e.target.selectionStart);
    updateQuery(newQuery);
  };

  // Handle suggestions
  const handleShowSuggestions = () => {
    if (textareaRef.current) {
      const position = textareaRef.current.selectionStart;
      setCursorPosition(position);
      setShowSuggestions(true);
    }
  };

  const applySuggestion = (suggestion) => {
    if (textareaRef.current) {
      const textarea = textareaRef.current;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newQuery = query.substring(0, start) + suggestion.text + query.substring(end);
      updateQuery(newQuery);
      
      // Set cursor position after suggestion
      setTimeout(() => {
        const newPosition = start + suggestion.text.length;
        textarea.setSelectionRange(newPosition, newPosition);
        textarea.focus();
      }, 0);
    }
    setShowSuggestions(false);
  };

  // Visual query builder components
  const VisualQueryBuilder = () => {
    const [conditions, setConditions] = useState([
      { field: '', operator: '', value: '', connector: '' }
    ]);

    const addCondition = () => {
      setConditions([...conditions, { field: '', operator: '', value: '', connector: 'AND' }]);
    };

    const removeCondition = (index) => {
      setConditions(conditions.filter((_, i) => i !== index));
    };

    const updateCondition = (index, key, value) => {
      const updated = [...conditions];
      updated[index][key] = value;
      setConditions(updated);
      
      // Generate T1QL from visual conditions
      generateQueryFromConditions(updated);
    };

    const generateQueryFromConditions = (conds) => {
      const validConditions = conds.filter(c => c.field && c.operator);
      if (validConditions.length === 0) return;

      let whereClause = validConditions.map((condition, index) => {
        let clause = `${condition.field} ${condition.operator} ${condition.value}`;
        if (index > 0) {
          clause = `${condition.connector} ${clause}`;
        }
        return clause;
      }).join(' ');

      const generatedQuery = `FROM customers WHERE ${whereClause} SHOW customer_name, email, location, orders, amount_spent ORDER BY created_at DESC`;
      updateQuery(generatedQuery);
    };

    return (
      <div className="visual-builder">
        <div className="builder-header">
          <h4 className="font-medium text-gray-900 mb-2">Constructor visual</h4>
          <p className="text-sm text-gray-600 mb-4">
            Construye tu consulta arrastrando condiciones
          </p>
        </div>

        <div className="conditions-list">
          {conditions.map((condition, index) => (
            <div key={index} className="condition-row">
              {index > 0 && (
                <select
                  value={condition.connector}
                  onChange={(e) => updateCondition(index, 'connector', e.target.value)}
                  className="connector-select"
                >
                  <option value="AND">Y</option>
                  <option value="OR">O</option>
                </select>
              )}

              <select
                value={condition.field}
                onChange={(e) => updateCondition(index, 'field', e.target.value)}
                className="field-select"
              >
                <option value="">Seleccionar campo</option>
                <option value="number_of_orders">Número de pedidos</option>
                <option value="amount_spent">Monto gastado</option>
                <option value="email_subscription_status">Suscripción email</option>
                <option value="location">Ubicación</option>
                <option value="fiscal.rfc">RFC</option>
                <option value="fiscal.person_type">Tipo de persona</option>
                <option value="last_order_date">Última compra</option>
                <option value="source">Fuente</option>
              </select>

              <select
                value={condition.operator}
                onChange={(e) => updateCondition(index, 'operator', e.target.value)}
                className="operator-select"
              >
                <option value="">Operador</option>
                <option value=">">mayor que</option>
                <option value=">=">mayor o igual que</option>
                <option value="=">igual a</option>
                <option value="<">menor que</option>
                <option value="<=">menor o igual que</option>
                <option value="CONTAINS">contiene</option>
                <option value="LIKE">similar a</option>
                <option value="IS NULL">es nulo</option>
                <option value="IS NOT NULL">no es nulo</option>
              </select>

              <input
                type="text"
                value={condition.value}
                onChange={(e) => updateCondition(index, 'value', e.target.value)}
                placeholder="Valor"
                className="value-input"
              />

              <button
                onClick={() => removeCondition(index)}
                className="remove-condition"
                disabled={conditions.length === 1}
              >
                ❌
              </button>
            </div>
          ))}
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={addCondition}
        >
          + Agregar condición
        </Button>
      </div>
    );
  };

  const suggestions = getSuggestions(cursorPosition);

  return (
    <div className="t1ql-editor">
      {/* Header */}
      <div className="editor-header">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">Constructor de criterios</h3>
          <div className="flex items-center gap-2">
            <Badge variant={complexity === 'simple' ? 'success' : complexity === 'medium' ? 'warning' : 'error'}>
              {complexity === 'simple' ? 'Simple' : complexity === 'medium' ? 'Intermedio' : 'Complejo'}
            </Badge>
            <div className="mode-toggle">
              <button 
                className={`mode-btn ${mode === 'visual' ? 'active' : ''}`}
                onClick={() => setMode('visual')}
                disabled={readOnly}
              >
                Visual
              </button>
              <button 
                className={`mode-btn ${mode === 'text' ? 'active' : ''}`}
                onClick={() => setMode('text')}
              >
                T1QL
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Editor Content */}
      <div className="editor-content">
        {mode === 'visual' && !readOnly ? (
          <VisualQueryBuilder />
        ) : (
          <div className="text-editor">
            <div className="editor-toolbar">
              {!readOnly && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={formatQuery}
                  >
                    📝 Formatear
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleShowSuggestions}
                  >
                    💡 Sugerencias
                  </Button>
                </>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={testQuery}
                disabled={!validation.isValid || isValidating}
              >
                {isValidating ? '⏳ Probando...' : '▶️ Probar'}
              </Button>
            </div>

            <div className="relative">
              <textarea
                ref={textareaRef}
                value={query}
                onChange={handleTextChange}
                onKeyDown={(e) => {
                  if (e.key === 'Tab') {
                    e.preventDefault();
                    const start = e.target.selectionStart;
                    const end = e.target.selectionEnd;
                    const newQuery = query.substring(0, start) + '  ' + query.substring(end);
                    updateQuery(newQuery);
                    setTimeout(() => {
                      e.target.setSelectionRange(start + 2, start + 2);
                    }, 0);
                  }
                }}
                placeholder="FROM customers WHERE..."
                className="query-textarea"
                rows={6}
                readOnly={readOnly}
              />

              {/* Suggestions dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="suggestions-dropdown">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => applySuggestion(suggestion)}
                      className="suggestion-item"
                    >
                      <span className="suggestion-text">{suggestion.text}</span>
                      <span className="suggestion-type">{suggestion.type}</span>
                      <span className="suggestion-desc">{suggestion.description}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Query Preview */}
      <div className="query-preview">
        <h4 className="preview-title">Vista previa</h4>
        
        {description && (
          <div className="query-description">
            <p className="text-sm text-gray-700">{description}</p>
          </div>
        )}

        <div className="formatted-query">
          <pre>{query}</pre>
        </div>

        {/* Validation Errors */}
        {validation.errors.length > 0 && (
          <div className="query-errors">
            <h5 className="error-title">Errores de validación:</h5>
            {validation.errors.map((error, index) => (
              <div key={index} className="error-message">
                <span className="error-icon">❌</span>
                {error.message}
              </div>
            ))}
          </div>
        )}

        {/* Performance Hints */}
        {performanceHints.length > 0 && (
          <div className="performance-hints">
            <h5 className="hint-title">Sugerencias de rendimiento:</h5>
            {performanceHints.map((hint, index) => (
              <div key={index} className={`hint-message hint-${hint.type}`}>
                <span className="hint-icon">
                  {hint.type === 'performance' ? '⚡' : '💡'}
                </span>
                <div>
                  <div className="hint-text">{hint.message}</div>
                  <div className="hint-suggestion">{hint.suggestion}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Test Results */}
      {testResults && (
        <div className="test-results">
          <h4 className="results-title">Resultados de la prueba</h4>
          
          {testResults.success ? (
            <div className="results-success">
              <div className="results-stats">
                <div className="stat">
                  <span className="stat-label">Clientes encontrados:</span>
                  <span className="stat-value">{testResults.customerCount}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Tiempo de ejecución:</span>
                  <span className="stat-value">{testResults.executionTime?.toFixed(0)}ms</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Tamaño estimado:</span>
                  <span className="stat-value">{testResults.estimatedSize?.description}</span>
                </div>
              </div>

              {testResults.sampleCustomers && testResults.sampleCustomers.length > 0 && (
                <div className="sample-customers">
                  <h5 className="sample-title">Clientes de muestra:</h5>
                  <div className="sample-list">
                    {testResults.sampleCustomers.map((customer, index) => (
                      <div key={index} className="sample-customer">
                        {customer.name || customer.customer_name || `Cliente ${index + 1}`}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="results-error">
              <span className="error-icon">❌</span>
              {testResults.error}
            </div>
          )}
        </div>
      )}

      {/* Estimation */}
      <div className="query-estimation">
        <div className="estimation-content">
          <span className="estimation-label">Tamaño estimado:</span>
          <span className="estimation-value">{estimation.description}</span>
        </div>
      </div>
    </div>
  );
};

export default T1QLEditor;