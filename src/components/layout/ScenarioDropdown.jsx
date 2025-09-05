import React, { useState, useRef, useEffect } from 'react';
import { useScenario } from '../../hooks/useScenario';
import { mockScenarios } from '../../data/mockScenarios';

const ScenarioDropdown = () => {
  const { currentScenario, setScenario, resetScenario } = useScenario();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleScenarioSelect = (scenario) => {
    setScenario(scenario);
    setIsOpen(false);
  };

  const handleReset = () => {
    resetScenario();
    setIsOpen(false);
  };

  return (
    <div className="scenario-dropdown" ref={dropdownRef}>
      <button 
        className="scenario-trigger"
        onClick={() => setIsOpen(!isOpen)}
        title="Cambiar escenario de prueba"
      >
        <span className="scenario-icon">🎭</span>
        <span className="scenario-text">
          Escenarios ({currentScenario?.name || 'Normal'})
        </span>
        <svg 
          className={`scenario-arrow ${isOpen ? 'open' : ''}`}
          width="16" 
          height="16" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      
      {isOpen && (
        <div className="scenario-menu">
          <div className="scenario-header">
            <h4>Escenarios de Prueba</h4>
            <button
              className="scenario-reset"
              onClick={handleReset}
              title="Resetear a escenario normal"
            >
              ↻ Resetear
            </button>
          </div>
          
          <div className="scenario-content">
            {mockScenarios.map(category => (
              <div key={category.category} className="scenario-category">
                <h5 className="category-title">{category.category}</h5>
                <div className="scenario-list">
                  {category.scenarios.map(scenario => (
                    <button
                      key={scenario.id}
                      className={`scenario-option ${
                        currentScenario?.id === scenario.id ? 'active' : ''
                      }`}
                      onClick={() => handleScenarioSelect(scenario)}
                      title={scenario.description}
                    >
                      <div className="scenario-option-content">
                        <strong className="scenario-name">{scenario.name}</strong>
                        <small className="scenario-desc">{scenario.description}</small>
                      </div>
                      {currentScenario?.id === scenario.id && (
                        <div className="scenario-active-indicator">✓</div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ScenarioDropdown;
