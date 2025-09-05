// App.jsx - Componente principal de la aplicación
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ScenarioProvider } from './hooks/useScenario';
import Layout from './components/layout/Layout';
import CustomerList from './pages/CustomerList';
import CustomerDetail from './pages/CustomerDetail';
import CustomerFormPage from './pages/CustomerFormPage';
import FusionablesPage from './pages/FusionablesPage';
import ClusterDetailPage from './pages/ClusterDetailPage';

// Importar páginas de segmentos
import SegmentsListPage from './pages/SegmentsListPage';
import SegmentDetailPage from './pages/SegmentDetailPage';
import SegmentTemplatesPage from './pages/SegmentTemplatesPage';
import CreateSegment from './pages/CreateSegment';

// Importar estilos
import './styles/globals.css';
import './styles/components.css';
import './styles/segments.css';
import './styles/duplicates.css';

// Componente de página simple para las rutas que aún no implementamos
const SimplePage = ({ title, description, icon }) => (
  <div className="max-w-2xl mx-auto text-center py-12">
    <div className="mb-6">
      <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
        <span className="text-4xl text-gray-400">{icon}</span>
      </div>
      <h2 className="heading-1 text-primary mb-2">{title}</h2>
      <p className="body-1 text-secondary">{description}</p>
    </div>
    
    <div className="text-left bg-gray-50 border border-gray-200 rounded-lg p-6">
      <h3 className="body-2 font-medium mb-3">💡 Funcionalidad Simulada</h3>
      <p className="body-3 text-secondary">
        Esta página representa la funcionalidad completa descrita en la documentación. 
        En el simulador, puedes navegar y explorar la interfaz, pero las acciones son simuladas 
        para propósitos de demostración UX.
      </p>
    </div>
  </div>
);

const App = () => {
  return (
    <ScenarioProvider>
      <Router>
        <Layout>
          <Routes>
            {/* Rutas de clientes existentes */}
            <Route path="/" element={<CustomerList />} />
            <Route path="/customer/:id" element={<CustomerDetail />} />
            <Route path="/customer/:id/edit" element={<CustomerFormPage />} />
            <Route path="/customer/new" element={<CustomerFormPage />} />
            
            {/* Rutas de segmentos completamente implementadas */}
            <Route path="/segments" element={<SegmentsListPage />} />
            <Route path="/segments/templates" element={<SegmentTemplatesPage />} />
            <Route path="/segments/create/custom" element={<CreateSegment />} />
            <Route path="/segments/:id" element={<SegmentDetailPage />} />
            <Route path="/segments/:id/edit" element={<CreateSegment />} />
            
            {/* Rutas de clientes fusionables v4.1 - ACTUALIZADA */}
            <Route path="/fusionables" element={<FusionablesPage />} />
            <Route path="/duplicates" element={<FusionablesPage />} />
            <Route path="/clusters/:clusterId" element={<ClusterDetailPage />} />
            
            {/* Otras rutas */}
            <Route 
              path="/configuration" 
              element={
                <SimplePage 
                  title="Configuración"
                  description="Configura automatizaciones, programas de lealtad, store credit y más"
                  icon="⚙️"
                />
              } 
            />
          </Routes>
        </Layout>
      </Router>
    </ScenarioProvider>
  );
};

export default App;