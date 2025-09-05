// Página CustomerDetail - Vista detallada del cliente estilo Shopify
import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useScenario } from '../hooks/useScenario';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import CustomerTimeline from '../components/customer/CustomerTimeline';
import StoreCreditPanel from '../components/customer/StoreCreditPanel';
import LoyaltyPanel from '../components/customer/LoyaltyPanel';
import T1ScoreIndicator from '../components/customer/T1ScoreIndicator';
import CommunicationModal from '../components/customer/CommunicationModal';
import { formatFullName, formatDate, formatAddress } from '../utils/formatters';

const CustomerDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { getFocusCustomer, setFocusCustomerById } = useScenario();
  const customer = getFocusCustomer();
  
  // Estados para modales y menús
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDeleteDataModal, setShowDeleteDataModal] = useState(false);
  const [showCommunicationModal, setShowCommunicationModal] = useState(false);
  
  // Estados para paneles expandibles estilo Shopify
  const [showStoreCreditPanel, setShowStoreCreditPanel] = useState(false);
  const [showLoyaltyPanel, setShowLoyaltyPanel] = useState(false);
  const [showT1ScorePanel, setShowT1ScorePanel] = useState(false);

  // Cargar cliente cuando cambia el ID
  React.useEffect(() => {
    if (id) {
      setFocusCustomerById(id);
    }
  }, [id, setFocusCustomerById]);

  // Manejar click fuera del menú para cerrarlo
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (showActionsMenu && !event.target.closest('.actions-menu-container')) {
        setShowActionsMenu(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showActionsMenu]);

  // Funciones para manejar las acciones
  const handleDeleteCustomer = () => {
    setShowActionsMenu(false);
    setShowDeleteModal(true);
  };

  const handleDeleteData = () => {
    setShowActionsMenu(false);
    setShowDeleteDataModal(true);
  };

  const handleSendCommunication = () => {
    setShowActionsMenu(false);
    setShowCommunicationModal(true);
  };

  const confirmDeleteCustomer = () => {
    console.log(`Eliminando cliente: ${customer.name} ${customer.lastName}`);
    setShowDeleteModal(false);
    navigate('/');
  };

  const confirmDeleteData = () => {
    console.log(`Eliminando información personal del cliente: ${customer.name} ${customer.lastName}`);
    setShowDeleteDataModal(false);
    navigate('/');
  };

  const handleCommunicationSend = (data) => {
    console.log('Enviando comunicación al cliente:', data);
    
    const channelsText = data.channels.map(ch => {
      if (ch === 'email') return 'Email';
      if (ch === 'whatsapp') return 'WhatsApp';
      if (ch === 'sms') return 'SMS';
      return ch;
    }).join(', ');
    
    alert(`✅ Comunicación programada vía ${channelsText} para ${customer.name} ${customer.lastName}`);
    
    setShowCommunicationModal(false);
  };

  // Si no hay cliente seleccionado, mostrar mensaje
  if (!customer) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <div className="mb-6">
          <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl text-gray-400">👤</span>
          </div>
          <h2 className="heading-1 text-primary mb-2">Cliente no encontrado</h2>
          <p className="body-1 text-secondary">
            Selecciona un cliente desde la lista principal para ver su información detallada.
          </p>
        </div>
        
        <Button variant="secondary" onClick={() => navigate('/')}>
          ← Volver a la lista
        </Button>
      </div>
    );
  }

  // Calcular saldo en tienda basado en puntos de lealtad
  const saldoTienda = (customer.loyaltyPoints || 0) * 0.10;

  // Resumen horizontal estilo Shopify - 2 filas de 4
  const renderHorizontalSummary = () => (
    <div className="space-y-3 mb-6">
      {/* Fila 1 */}
      <div className="grid grid-cols-4 gap-3">
        {/* Store Credit (fase 2) - Clickeable */}
        <Card 
          className="p-3 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setShowStoreCreditPanel(true)}
        >
          <div className="text-center">
            <div className="text-lg font-bold text-success">
              {new Intl.NumberFormat('es-MX', { 
                style: 'currency', 
                currency: customer.country === 'BR' ? 'BRL' : 'MXN'
              }).format(customer.storeCredit || 0).replace('.00', '')}
            </div>
            <div className="font-medium text-gray-600 text-xs mt-1">Store Credit (fase 2)</div>
          </div>
        </Card>

        {/* Saldo en tienda - Clickeable */}
        <Card 
          className="p-3 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setShowStoreCreditPanel(true)}
        >
          <div className="text-center">
            <div className="text-lg font-bold text-success">
              {new Intl.NumberFormat('es-MX', { 
                style: 'currency', 
                currency: customer.country === 'BR' ? 'BRL' : 'MXN'
              }).format(saldoTienda).replace('.00', '')}
            </div>
            <div className="font-medium text-gray-600 text-xs mt-1">Saldo en tienda</div>
          </div>
        </Card>

        {/* Número de pedidos histórico */}
        <Card className="p-3">
          <div className="text-center">
            <div className="text-lg font-bold text-primary">{customer.orderCount || 0}</div>
            <div className="font-medium text-gray-600 text-xs mt-1">Pedidos</div>
          </div>
        </Card>

        {/* Cliente desde */}
        <Card className="p-3">
          <div className="text-center">
            <div className="text-sm font-bold text-primary">
              {formatDate(customer.createdAt, { year: 'numeric', month: 'short' })}
            </div>
            <div className="font-medium text-gray-600 text-xs mt-1">Cliente desde</div>
          </div>
        </Card>
      </div>

      {/* Fila 2 */}
      <div className="grid grid-cols-4 gap-3">
        {/* Puntos de lealtad (fase 2) - Clickeable */}
        <Card 
          className="p-3 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setShowLoyaltyPanel(true)}
        >
          <div className="text-center">
            <div className="text-lg font-bold text-warning">
              {(customer.loyaltyPoints || 0).toLocaleString()}
            </div>
            <div className="font-medium text-gray-600 text-xs mt-1">Puntos Lealtad (fase 2)</div>
          </div>
        </Card>

        {/* T1 Score (fase 2) - Clickeable */}
        <Card 
          className="p-3 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => setShowT1ScorePanel(true)}
        >
          <div className="text-center">
            <div className={`text-lg font-bold ${
              customer.t1Score === 'high' ? 'text-success' : 
              customer.t1Score === 'medium' ? 'text-warning' : 'text-error'
            }`}>
              {customer.t1Score === 'high' ? 'Bajo' : 
               customer.t1Score === 'medium' ? 'Medio' : 'Alto'}
            </div>
            <div className="font-medium text-gray-600 text-xs mt-1">Riesgo T1 (fase 2)</div>
          </div>
        </Card>

        {/* Importe gastado total */}
        <Card className="p-3">
          <div className="text-center">
            <div className="text-lg font-bold text-success">
              {new Intl.NumberFormat('es-MX', { 
                style: 'currency', 
                currency: customer.country === 'BR' ? 'BRL' : 'MXN'
              }).format(customer.totalSpent || 0).replace('.00', '')}
            </div>
            <div className="font-medium text-gray-600 text-xs mt-1">Importe gastado</div>
          </div>
        </Card>

        {/* AOV */}
        <Card className="p-3">
          <div className="text-center">
            <div className="text-lg font-bold text-primary">
              {new Intl.NumberFormat('es-MX', { 
                style: 'currency', 
                currency: customer.country === 'BR' ? 'BRL' : 'MXN'
              }).format(customer.totalSpent / Math.max(customer.orderCount, 1) || 0).replace('.00', '')}
            </div>
            <div className="font-medium text-gray-600 text-xs mt-1">AOV</div>
          </div>
        </Card>
      </div>
    </div>
  );

  // Layout principal estilo Shopify - Una sola vista
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
              ← Volver
            </Button>
            <h1 className="heading-1 text-primary">
              {formatFullName(customer.name, customer.lastName)}
            </h1>
          </div>
          <div className="flex items-center gap-4 text-secondary body-2">
            <span>📍 {customer.addresses?.[0]?.city}, {customer.country}</span>
            <span>📅 Cliente desde {formatDate(customer.createdAt, { year: 'numeric', month: 'long' })}</span>
            <span>🆔 {customer.id}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Indicadores de estado */}
          <Badge variant={
            customer.t1Score === 'high' ? 'success' : 
            customer.t1Score === 'medium' ? 'warning' : 'error'
          }>
            {customer.t1Score === 'high' ? 'Bajo Riesgo' : 
             customer.t1Score === 'medium' ? 'Riesgo Medio' : 'Alto Riesgo'}
          </Badge>
          
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => navigate(`/customer/${id}/edit`)}>
              ✏️ Editar
            </Button>
            
            <div className="relative actions-menu-container">
              <Button 
                variant="secondary" 
                size="sm"
                onClick={() => setShowActionsMenu(!showActionsMenu)}
              >
                Más acciones ▼
              </Button>
              
              {showActionsMenu && (
                <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-2 min-w-56 z-50">
                  <button
                    onClick={handleSendCommunication}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 transition-colors text-sm"
                  >
                    📱 Enviar comunicación
                  </button>
                  <div className="border-t border-gray-200 my-1"></div>
                  <button
                    onClick={handleDeleteData}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 transition-colors text-sm text-orange-600"
                  >
                    🗑️ Eliminar información personal
                  </button>
                  <button
                    onClick={handleDeleteCustomer}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 transition-colors text-sm text-red-600"
                  >
                    ❌ Eliminar cliente
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Resumen horizontal estilo Shopify */}
      {renderHorizontalSummary()}

      {/* Contenido principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cronología y pedidos (2/3 del ancho) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Último pedido realizado */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Último pedido realizado</h3>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm">Ver todos los pedidos</Button>
                <Button variant="primary" size="sm">Crear pedido</Button>
              </div>
            </div>
            
            {customer.orderCount > 0 ? (
              <div className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <a href="#" className="text-blue-600 font-medium">#1060</a>
                    <Badge variant="success" className="text-xs">Pagado</Badge>
                    <Badge variant="warning" className="text-xs">No preparado</Badge>
                  </div>
                  <div className="font-medium">17,40 $</div>
                </div>
                
                <div className="text-sm text-gray-500 mb-3">
                  28 de julio de 2025 a las 14:38 de 🏪 Tienda online
                </div>
                
                <div className="flex items-center justify-between py-3 border-t">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center">
                      <span className="text-xs">📦</span>
                    </div>
                    <div>
                      <div className="font-medium text-sm">JLBL1 BOWL 14mm MALE WITH RING CLEAR (JL-P001)</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm">x 1</span>
                    <span className="font-medium">15,00 $</span>
                  </div>
                </div>
                
                <div className="flex gap-2 justify-end mt-4">
                  <Button variant="secondary" size="sm">Ver todos los pedidos</Button>
                  <Button variant="primary" size="sm">Crear pedido</Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-secondary">
                <div className="text-4xl mb-4">📦</div>
                <p>Este cliente aún no ha realizado ningún pedido</p>
              </div>
            )}
          </Card>

          {/* Cronología */}
          <CustomerTimeline customerId={customer.id} />
        </div>
        
        {/* Panel lateral (1/3 del ancho) */}
        <div className="space-y-4">
          {/* Información del cliente */}
          <Card 
            title="Cliente"
            actions={
              <button className="text-gray-400 hover:text-gray-600">
                ⋯
              </button>
            }
          >
            <div className="space-y-4">
              {/* Información de contacto */}
              <div>
                <h4 className="font-medium text-sm mb-2">Información de contacto</h4>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <a href={`mailto:${customer.email}`} className="text-blue-600 text-sm hover:underline">
                      {customer.email}
                    </a>
                    <button className="text-gray-400 hover:text-gray-600">
                      📋
                    </button>
                  </div>
                  <div className="text-sm">{customer.phone}</div>
                  <div className="text-sm text-gray-500">Recibirás notificaciones en Español</div>
                </div>
              </div>
              
              {/* Dirección predeterminada */}
              <div>
                <h4 className="font-medium text-sm mb-2">Dirección predeterminada</h4>
                {customer.addresses?.[0] ? (
                  <div className="text-sm text-gray-600">
                    <div className="font-medium">{formatFullName(customer.name, customer.lastName)}</div>
                    <div>{formatAddress(customer.addresses[0])}</div>
                    <div>{customer.country}</div>
                    <div>{customer.phone}</div>
                  </div>
                ) : (
                  <div className="text-sm text-gray-500">No hay dirección registrada</div>
                )}
              </div>
              
              {/* Estado de marketing */}
              <div>
                <h4 className="font-medium text-sm mb-2">Marketing</h4>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      customer.marketingSubscriptions?.includes('email') ? 'bg-green-500' : 'bg-gray-300'
                    }`}></div>
                    <span className="text-sm">Correo electrónico suscrito</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      customer.marketingSubscriptions?.includes('sms') ? 'bg-green-500' : 'bg-gray-300'
                    }`}></div>
                    <span className="text-sm">SMS no suscrito</span>
                  </div>
                </div>
              </div>
              
              {/* Información fiscal */}
              <div>
                <h4 className="font-medium text-sm mb-2">Información fiscal</h4>
                <div className="text-sm text-gray-600">
                  {customer.fiscalData?.rfc ? (
                    <div>
                      <div>RFC: {customer.fiscalData.rfc}</div>
                      {customer.fiscalData.regimenFiscal && (
                        <div>Régimen: {customer.fiscalData.regimenFiscal}</div>
                      )}
                    </div>
                  ) : (
                    <div>Recaudar impuestos</div>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Crédito en tienda */}
          <Card title="Crédito en tienda" actions={
            <button className="text-gray-400 hover:text-gray-600">
              ✏️
            </button>
          }>
            <div className="text-sm text-gray-600">
              Sin crédito en tienda
            </div>
          </Card>

          {/* Etiquetas */}
          <Card title="Etiquetas" actions={
            <button className="text-gray-400 hover:text-gray-600">
              ✏️
            </button>
          }>
            <div className="space-y-2">
              {customer.tags && customer.tags.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {customer.tags.map((tag, index) => (
                    <span key={index} className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-gray-100 text-gray-800">
                      {tag}
                      <button className="ml-1 text-gray-400 hover:text-gray-600">×</button>
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-gray-500">Sin etiquetas</div>
              )}
              <input 
                type="text" 
                placeholder="" 
                className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm"
              />
            </div>
          </Card>

          {/* Notas */}
          <Card title="Notas" actions={
            <button className="text-gray-400 hover:text-gray-600">
              ✏️
            </button>
          }>
            <div className="text-sm text-gray-500">
              Sin notas
            </div>
          </Card>
        </div>
      </div>

      {/* Modales */}
      {/* Modal de eliminar cliente */}
      <Modal 
        isOpen={showDeleteModal} 
        onClose={() => setShowDeleteModal(false)}
        title="¿Seguro de que quieres eliminar este cliente?"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Recuerda que <strong>no podrán ser eliminados</strong> clientes que:
          </p>
          <ul className="text-sm text-gray-600 space-y-1 ml-4">
            <li>• Cuenten con un historial de pedidos</li>
            <li>• Estén suscritos a email marketing</li>
          </ul>
          
          <div className="flex gap-3 justify-end pt-4">
            <Button 
              variant="secondary" 
              onClick={() => setShowDeleteModal(false)}
            >
              Cancelar
            </Button>
            <Button 
              variant="error" 
              onClick={confirmDeleteCustomer}
            >
              Sí, eliminar
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal de eliminar información personal */}
      <Modal 
        isOpen={showDeleteDataModal} 
        onClose={() => setShowDeleteDataModal(false)}
        title="Eliminar información personal"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Se eliminará información con la que se pueda identificar al cliente como:
          </p>
          <ul className="text-sm text-gray-600 space-y-1 ml-4">
            <li>• Nombre</li>
            <li>• Dirección</li>
            <li>• IP</li>
            <li>• Correo electrónico y teléfono</li>
            <li>• Número de tarjeta de crédito</li>
          </ul>
          
          <div className="flex items-center gap-2 p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <span className="text-orange-500">📅</span>
            <div className="text-sm text-orange-700">
              <strong>Los datos se eliminarán el 3 de octubre de 2025.</strong> Una vez eliminados los datos no se pueden recuperar, puedes cancelar este proceso hasta esta fecha. Conservaremos la información de los pedidos
            </div>
          </div>
          
          <div className="flex gap-3 justify-end pt-4">
            <Button 
              variant="secondary" 
              onClick={() => setShowDeleteDataModal(false)}
            >
              Cancelar
            </Button>
            <Button 
              variant="error" 
              onClick={confirmDeleteData}
            >
              Guardar
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal de comunicación */}
      <CommunicationModal
        isOpen={showCommunicationModal}
        onClose={() => setShowCommunicationModal(false)}
        selectedCustomers={[customer]}
        onSend={handleCommunicationSend}
      />

      {/* Modal de Store Credit / Saldo disponible en tienda */}
      <Modal
        isOpen={showStoreCreditPanel}
        onClose={() => setShowStoreCreditPanel(false)}
        title="Saldo disponible en tienda"
        size="lg"
      >
        <div className="space-y-6">
          {/* Header con saldo total */}
          <div className="text-center">
            <div className="text-4xl font-bold text-success mb-2">
              {new Intl.NumberFormat('es-MX', { 
                style: 'currency', 
                currency: customer.country === 'BR' ? 'BRL' : 'MXN'
              }).format(customer.storeCredit || 0)}
            </div>
            <div className="text-secondary">Disponible para usar</div>
            <div className="mt-4">
              <Button variant="error" size="sm">Agregar Store Credit</Button>
            </div>
          </div>

          {/* Estado */}
          <div className="flex items-center justify-between">
            <span className="font-medium">Estado:</span>
            <Badge variant="success">Activo</Badge>
          </div>

          {/* Movimientos Recientes */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium">Movimientos Recientes</h4>
              <Button variant="ghost" size="sm">Ver todos</Button>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-medium text-sm">Compensación por retraso en envío</div>
                  <div className="text-xs text-secondary">15/11/2024</div>
                </div>
                <div className="text-success font-medium">+$250.00</div>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-medium text-sm">Usado en pedido #1087</div>
                  <div className="text-xs text-secondary">10/11/2024</div>
                </div>
                <div className="text-error font-medium">-$100.00</div>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <div className="font-medium text-sm">Devolución por producto defectuoso</div>
                  <div className="text-xs text-secondary">25/10/2024</div>
                </div>
                <div className="text-success font-medium">+$150.00</div>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Modal de Programa de Lealtad (fase 2) */}
      <Modal
        isOpen={showLoyaltyPanel}
        onClose={() => setShowLoyaltyPanel(false)}
        title="Programa de Lealtad (fase 2)"
        size="lg"
      >
        <div className="space-y-6">
          {/* Header con puntos */}
          <div className="text-center">
            <div className="text-4xl font-bold text-warning mb-2">
              {(customer.loyaltyPoints || 0).toLocaleString()}
            </div>
            <div className="text-secondary">Puntos acumulados</div>
            <div className="mt-2">
              <Badge variant="warning">Nivel Oro</Badge>
            </div>
          </div>

          {/* Equivalencia en dinero */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
            <div className="font-medium text-yellow-800">
              Equivalen a {new Intl.NumberFormat('es-MX', { 
                style: 'currency', 
                currency: customer.country === 'BR' ? 'BRL' : 'MXN'
              }).format(saldoTienda)} en saldo de tienda
            </div>
            <div className="text-sm text-yellow-600 mt-1">1 punto = $0.10</div>
          </div>

          {/* Beneficios del nivel */}
          <div>
            <h4 className="font-medium mb-3">Beneficios Nivel Oro</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span className="text-sm">Envío gratuito en todos los pedidos</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span className="text-sm">15% de descuento en productos seleccionados</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span className="text-sm">Acceso prioritario a nuevos productos</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span className="text-sm">Atención al cliente prioritaria</span>
              </div>
            </div>
          </div>

          {/* Progreso hacia el siguiente nivel */}
          <div>
            <h4 className="font-medium mb-3">Progreso hacia Nivel Platino</h4>
            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
              <div className="bg-yellow-500 h-2 rounded-full" style={{width: '75%'}}></div>
            </div>
            <div className="text-sm text-secondary">2,800 puntos para el siguiente nivel</div>
          </div>
        </div>
      </Modal>

      {/* Modal de Evaluación de Riesgo T1 (fase 2) */}
      <Modal
        isOpen={showT1ScorePanel}
        onClose={() => setShowT1ScorePanel(false)}
        title="Evaluación de Riesgo T1 (fase 2)"
        size="lg"
      >
        <div className="space-y-6">
          {/* Score principal */}
          <div className="text-center">
            <div className={`text-6xl font-bold mb-2 ${
              customer.t1Score === 'high' ? 'text-success' : 
              customer.t1Score === 'medium' ? 'text-warning' : 'text-error'
            }`}>
              {customer.t1Score === 'high' ? '8.5' : 
               customer.t1Score === 'medium' ? '6.2' : '3.1'}
            </div>
            <div className="text-secondary mb-2">Score de Riesgo</div>
            <Badge variant={
              customer.t1Score === 'high' ? 'success' : 
              customer.t1Score === 'medium' ? 'warning' : 'error'
            }>
              {customer.t1Score === 'high' ? 'Riesgo Bajo' : 
               customer.t1Score === 'medium' ? 'Riesgo Medio' : 'Riesgo Alto'}
            </Badge>
          </div>

          {/* Factores evaluados */}
          <div>
            <h4 className="font-medium mb-4">Factores Evaluados</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium">Historial de Pagos</span>
                </div>
                <Badge variant="success">Excelente</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium">Frecuencia de Compras</span>
                </div>
                <Badge variant="success">Alta</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm font-medium">Valor de Transacciones</span>
                </div>
                <Badge variant="warning">Medio</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium">Antigüedad como Cliente</span>
                </div>
                <Badge variant="success">2+ años</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm font-medium">Tasa de Devoluciones</span>
                </div>
                <Badge variant="success">Baja</Badge>
              </div>
            </div>
          </div>

          {/* Recomendaciones */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-800 mb-2">Recomendaciones</h4>
            <ul className="space-y-1 text-sm text-blue-700">
              <li>• Cliente de bajo riesgo - Apto para todos los productos</li>
              <li>• Elegible para límites de crédito extendidos</li>
              <li>• Candidato ideal para programas VIP</li>
              <li>• Procesar pedidos con validación mínima</li>
            </ul>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CustomerDetail;
