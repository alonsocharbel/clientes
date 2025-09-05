// Componente Header - Cabecera principal T1
import React from 'react';
import ScenarioDropdown from './ScenarioDropdown';

const Header = ({ 
  title = "T1 Clientes", 
  user = { name: "Admin", avatar: null },
  className = '' 
}) => {
  return (
    <header className={`app-header ${className}`}>
      <div className="flex items-center">
        <div className="flex items-center mr-8">
          <div className="w-8 h-8 bg-primary rounded flex items-center justify-center mr-3">
            <span className="text-white font-bold text-sm">T1</span>
          </div>
          <h1 className="heading-1 text-primary">{title}</h1>
        </div>
      </div>
      
      <div className="flex items-center space-x-4">
        {/* Dropdown de escenarios */}
        <ScenarioDropdown />
        
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" />
            ) : (
              <span className="text-sm font-medium text-gray-600">
                {user.name.charAt(0)}
              </span>
            )}
          </div>
          <span className="body-2 text-secondary">{user.name}</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
