// Componente Sidebar - Barra lateral de navegación T1tienda con segmentos actualizados
import React, { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { getFusionableCustomersCount } from '../../data/mockData';

const Sidebar = ({ className = '' }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [expandedSections, setExpandedSections] = useState({
    products: false,
    orders: false,
    sales: false,
    reports: false,
    payments: false,
    customers: true, // Expandido por defecto ya que estamos en el módulo de clientes
    site: false
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleMenuClick = (path) => {
    navigate(path);
  };

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    return location.pathname.startsWith(path) && path !== '/';
  };

  // Función específica para verificar si estamos en segmentos
  const isSegmentsActive = () => {
    return location.pathname === '/segments' || 
           location.pathname.startsWith('/segments/');
  };

  const mainMenuItems = [
    {
      id: 'home',
      label: 'Inicio',
      icon: '🏠',
      path: '/dashboard',
      active: location.pathname === '/dashboard'
    },
    {
      id: 'products',
      label: 'Mis productos',
      icon: '📦',
      hasSubmenu: true,
      expanded: expandedSections.products,
      submenu: [
        { label: 'Todos los productos', path: '/products' },
        { label: 'Inventario', path: '/inventory' },
        { label: 'Transferencias', path: '/transfers' }
      ]
    },
    {
      id: 'orders',
      label: 'Mis pedidos',
      icon: '📋',
      hasSubmenu: true,
      expanded: expandedSections.orders,
      submenu: [
        { label: 'Todos los pedidos', path: '/orders' },
        { label: 'Borradores', path: '/drafts' },
        { label: 'Pedidos abandonados', path: '/abandoned' }
      ]
    },
    {
      id: 'sales',
      label: 'Canales de venta',
      icon: '☁️',
      hasSubmenu: true,
      expanded: expandedSections.sales,
      submenu: [
        { label: 'Tienda online', path: '/online-store' },
        { label: 'Point of Sale', path: '/pos' },
        { label: 'Mercado Libre', path: '/mercadolibre' }
      ]
    },
    {
      id: 'reports',
      label: 'Reportes',
      icon: '📊',
      hasSubmenu: true,
      expanded: expandedSections.reports,
      submenu: [
        { label: 'Resumen', path: '/analytics' },
        { label: 'Ventas', path: '/sales-reports' },
        { label: 'Productos', path: '/product-reports' }
      ]
    },
    {
      id: 'payments',
      label: 'Mis pagos',
      icon: '💳',
      hasSubmenu: true,
      expanded: expandedSections.payments,
      submenu: [
        { label: 'Transacciones', path: '/transactions' },
        { label: 'Disputas', path: '/disputes' },
        { label: 'Configuración', path: '/payment-settings' }
      ]
    },
    {
      id: 'customers',
      label: 'Clientes',
      icon: '👥',
      hasSubmenu: true,
      expanded: expandedSections.customers,
      active: isActive('/') || isActive('/customer') || isSegmentsActive() || isActive('/fusionables'),
      submenu: [
        { 
          label: 'Todos los clientes', 
          path: '/', 
          active: location.pathname === '/' || location.pathname.startsWith('/customer')
        },
        { 
          label: 'Segmentos', 
          path: '/segments', 
          active: isSegmentsActive(),
          icon: '📊'
        },
        { 
          label: 'Clientes fusionables', 
          path: '/fusionables', 
          active: location.pathname === '/fusionables',
          notification: getFusionableCustomersCount(),
          icon: '🔄'
        }
      ]
    },
    {
      id: 'discounts',
      label: 'Descuentos',
      icon: '🏷️',
      path: '/discounts',
      active: location.pathname === '/discounts'
    },
    {
      id: 'marketing',
      label: 'Marketing',
      icon: '📢',
      path: '/marketing',
      active: location.pathname === '/marketing'
    },
    {
      id: 'site',
      label: 'Mi sitio',
      icon: '🏪',
      hasSubmenu: true,
      expanded: expandedSections.site,
      submenu: [
        { label: 'Temas', path: '/themes' },
        { label: 'Páginas', path: '/pages' },
        { label: 'Dominios', path: '/domains' }
      ]
    },
    {
      id: 'fulfillment',
      label: 'Fulfillment',
      icon: '📦',
      path: '/fulfillment',
      active: location.pathname === '/fulfillment'
    }
  ];

  return (
    <aside className={`app-sidebar ${className}`}>
      <nav>
        <ul className="space-y-1">
          {mainMenuItems.map((item) => (
            <li key={item.id}>
              {/* Elemento principal del menú */}
              <div
                className={`menu-item ${
                  item.active ? 'active' : ''
                } ${item.hasSubmenu ? 'has-submenu' : ''}`}
              >
                <button
                  onClick={() => {
                    if (item.hasSubmenu) {
                      toggleSection(item.id);
                    } else {
                      handleMenuClick(item.path);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 text-left rounded-lg transition-colors ${
                    item.active
                      ? 'bg-red-50 text-primary border-l-3 border-primary'
                      : 'text-secondary hover:bg-gray-100 hover:text-primary'
                  }`}
                >
                  <div className="flex items-center">
                    <span className="mr-3 text-lg">{item.icon}</span>
                    <span className="body-2 font-medium">{item.label}</span>
                  </div>
                  
                  {item.hasSubmenu && (
                    <svg
                      className={`w-4 h-4 transition-transform ${
                        item.expanded ? 'rotate-90' : 'rotate-0'
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Submenú */}
              {item.hasSubmenu && item.expanded && (
                <ul className="ml-6 mt-1 space-y-1">
                  {item.submenu.map((subItem, index) => (
                    <li key={index}>
                      <Link
                        to={subItem.path}
                        className={`w-full flex items-center justify-between px-4 py-2 text-left rounded-lg transition-colors ${
                          subItem.active
                            ? 'bg-red-50 text-primary font-medium'
                            : 'text-secondary hover:bg-gray-50 hover:text-primary'
                        }`}
                      >
                        <div className="flex items-center">
                          {subItem.icon ? (
                            <span className="mr-3 text-sm">{subItem.icon}</span>
                          ) : (
                            <div className="w-2 h-2 rounded-full bg-gray-300 mr-3"></div>
                          )}
                          <span className="body-3">{subItem.label}</span>
                        </div>
                        {subItem.notification && (
                          <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-5 h-5 flex items-center justify-center font-medium">
                            {subItem.notification}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        
        {/* Footer del sidebar - Ecosistema T1 */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <div className="px-4">
            <h3 className="body-3 font-semibold text-muted uppercase tracking-wider mb-3">
              Ecosistema T1
            </h3>
            <ul className="space-y-2">
              <li>
                <a href="#" className="flex items-center text-secondary hover:text-primary body-3 py-1">
                  <span className="mr-2">💳</span>
                  T1pagos
                </a>
              </li>
              <li>
                <a href="#" className="flex items-center text-secondary hover:text-primary body-3 py-1">
                  <span className="mr-2">📦</span>
                  T1envíos
                </a>
              </li>
              <li>
                <a href="#" className="flex items-center text-secondary hover:text-primary body-3 py-1">
                  <span className="mr-2">🛍️</span>
                  T1tienda
                  <span className="ml-2 px-2 py-0.5 bg-primary text-white text-xs rounded">Actual</span>
                </a>
              </li>
              <li>
                <a href="#" className="flex items-center text-secondary hover:text-primary body-3 py-1">
                  <span className="mr-2">🔍</span>
                  T1score
                </a>
              </li>
            </ul>
            
            {/* Configuración al final */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <Link
                to="/configuration"
                className={`w-full flex items-center text-left py-2 rounded-lg transition-colors ${
                  location.pathname === '/configuration'
                    ? 'bg-red-50 text-primary'
                    : 'text-secondary hover:text-primary'
                }`}
              >
                <span className="mr-2">⚙️</span>
                <span className="body-3">Configuración</span>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;