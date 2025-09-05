import React, { useState } from 'react';
import Badge from './Badge';

/**
 * Componente de pestañas reutilizable
 * Soporta badges, contenido dinámico y estilos personalizables
 */
const Tabs = ({ 
  tabs, 
  defaultTab, 
  onChange, 
  className = '', 
  variant = 'default' // 'default', 'pills', 'underline'
}) => {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.key);

  // Manejar cambio de pestaña
  const handleTabChange = (tabKey) => {
    setActiveTab(tabKey);
    if (onChange) {
      onChange(tabKey);
    }
  };

  // Obtener estilos según variante
  const getTabStyles = (isActive) => {
    const baseStyles = 'px-4 py-2 text-sm font-medium transition-colors cursor-pointer';
    
    switch (variant) {
      case 'pills':
        return `${baseStyles} rounded-md ${
          isActive 
            ? 'bg-blue-600 text-white' 
            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
        }`;
      
      case 'underline':
        return `${baseStyles} border-b-2 ${
          isActive 
            ? 'border-blue-600 text-blue-600' 
            : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
        }`;
      
      default:
        return `${baseStyles} border border-gray-300 ${
          isActive 
            ? 'bg-white text-blue-600 border-blue-600' 
            : 'bg-gray-50 text-gray-600 hover:text-gray-900 hover:bg-gray-100'
        }`;
    }
  };

  // Obtener contenido de la pestaña activa
  const getActiveContent = () => {
    const activeTabData = tabs.find(tab => tab.key === activeTab);
    return activeTabData?.content || null;
  };

  if (!tabs || tabs.length === 0) {
    return null;
  }

  return (
    <div className={`tabs-container ${className}`}>
      {/* Header de pestañas */}
      <div className={`tabs-header ${
        variant === 'underline' 
          ? 'border-b border-gray-200' 
          : variant === 'pills' 
            ? 'space-x-2' 
            : 'border-b border-gray-300'
      }`}>
        <nav className={`flex ${variant === 'pills' ? 'space-x-2' : 'space-x-0'}`}>
          {tabs.map((tab, index) => (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              disabled={tab.disabled}
              className={`
                ${getTabStyles(activeTab === tab.key)}
                ${tab.disabled ? 'opacity-50 cursor-not-allowed' : ''}
                ${variant === 'default' && index === 0 ? 'rounded-l-md' : ''}
                ${variant === 'default' && index === tabs.length - 1 ? 'rounded-r-md' : ''}
                ${variant === 'default' && index > 0 ? '-ml-px' : ''}
              `}
            >
              <div className="flex items-center gap-2">
                {/* Icono si existe */}
                {tab.icon && (
                  <span className="text-lg">{tab.icon}</span>
                )}
                
                {/* Label */}
                <span>{tab.label}</span>
                
                {/* Badge si existe */}
                {tab.badge && (
                  <Badge 
                    variant={tab.badgeVariant || 'neutral'} 
                    size="sm"
                    className="ml-1"
                  >
                    {tab.badge}
                  </Badge>
                )}
              </div>
            </button>
          ))}
        </nav>
      </div>

      {/* Contenido de la pestaña activa */}
      <div className="tabs-content mt-4">
        {getActiveContent()}
      </div>
    </div>
  );
};

export default Tabs;
