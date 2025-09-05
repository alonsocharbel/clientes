// Componente Layout - Layout principal de la aplicación
import React from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import ScenarioDropdown from './ScenarioDropdown';

const Layout = ({ children, className = '' }) => {
  return (
    <div className={`min-h-screen bg-gray-100 ${className}`}>
      <Header />
      <Sidebar />
      <ScenarioDropdown />
      
      <main className="app-main">
        <div className="max-w-full">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
