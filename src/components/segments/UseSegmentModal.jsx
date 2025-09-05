// Modal "Usar Segmento" - Opciones de Email y Descuentos
import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';

const UseSegmentModal = ({ segment, onClose, onEmail, onDiscount }) => {
  const [currentStep, setCurrentStep] = useState('selection'); // 'selection', 'email', 'discount'
  const [emailData, setEmailData] = useState({
    subject: '',
    template: 'promotional',
    personalizations: true
  });
  const [discountData, setDiscountData] = useState({
    code: '',
    type: 'percentage',
    value: '',
    minAmount: '',
    expiryDays: '7'
  });

  // Handle option selection
  const handleOptionSelect = (option) => {
    if (option === 'email') {
      setCurrentStep('email');
    } else if (option === 'discount') {
      setCurrentStep('discount');
    }
  };

  // Handle email form submission
  const handleEmailSubmit = () => {
    if (!emailData.subject.trim()) {
      alert('El asunto del email es requerido');
      return;
    }
    onEmail(emailData);
  };

  // Handle discount form submission
  const handleDiscountSubmit = () => {
    if (!discountData.code.trim() || !discountData.value) {
      alert('Código y valor del descuento son requeridos');
      return;
    }
    onDiscount(discountData);
  };

  // Generate discount code suggestion
  const generateDiscountCode = () => {
    const segmentName = segment.name.replace(/\s+/g, '').substring(0, 6).toUpperCase();
    const random = Math.floor(Math.random() * 100);
    return `${segmentName}${random}`;
  };

  // Render main selection screen
  const renderSelection = () => (
    <div className="use-segment-options">
      <div 
        className="option-card"
        onClick={() => handleOptionSelect('email')}
      >
        <div className="option-icon">
          <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <div className="option-content">
          <h3 className="font-semibold text-gray-900">Email</h3>
          <p className="text-sm text-gray-600">
            Envía un correo electrónico a los clientes para compartir promociones y actualizaciones.
          </p>
        </div>
        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>

      <div 
        className="option-card"
        onClick={() => handleOptionSelect('discount')}
      >
        <div className="option-icon">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
            <span className="text-green-600 font-bold text-lg">%</span>
          </div>
        </div>
        <div className="option-content">
          <h3 className="font-semibold text-gray-900">Descuentos</h3>
          <p className="text-sm text-gray-600">
            Ofrece un descuento a los clientes del segmento.
          </p>
        </div>
        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </div>
  );

  // Render email configuration
  const renderEmailConfig = () => (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <button 
          onClick={() => setCurrentStep('selection')}
          className="text-blue-600 hover:text-blue-700 text-sm flex items-center"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Volver a opciones
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Asunto del email *
        </label>
        <Input
          type="text"
          value={emailData.subject}
          onChange={(e) => setEmailData({ ...emailData, subject: e.target.value })}
          placeholder="Ej: Oferta especial para ti"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tipo de template
        </label>
        <select 
          value={emailData.template}
          onChange={(e) => setEmailData({ ...emailData, template: e.target.value })}
          className="form-input"
        >
          <option value="promotional">Promocional</option>
          <option value="newsletter">Newsletter</option>
          <option value="announcement">Anuncio</option>
          <option value="reactivation">Reactivación</option>
        </select>
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="personalizations"
          checked={emailData.personalizations}
          onChange={(e) => setEmailData({ ...emailData, personalizations: e.target.checked })}
          className="mr-2"
        />
        <label htmlFor="personalizations" className="text-sm text-gray-700">
          Incluir personalizaciones (nombre del cliente, datos específicos)
        </label>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-blue-500 mt-0.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h4 className="text-sm font-medium text-blue-800">Vista previa</h4>
            <p className="text-sm text-blue-700 mt-1">
              Este email será enviado a <strong>{segment.customerCount || 0} clientes</strong> del segmento "{segment.name}".
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button 
          variant="secondary"
          onClick={onClose}
          className="flex-1"
        >
          Cancelar
        </Button>
        <Button 
          variant="primary"
          onClick={handleEmailSubmit}
          className="flex-1"
        >
          Enviar email
        </Button>
      </div>
    </div>
  );

  // Render discount configuration
  const renderDiscountConfig = () => (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <button 
          onClick={() => setCurrentStep('selection')}
          className="text-blue-600 hover:text-blue-700 text-sm flex items-center"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Volver a opciones
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Código del descuento *
        </label>
        <div className="flex gap-2">
          <Input
            type="text"
            value={discountData.code}
            onChange={(e) => setDiscountData({ ...discountData, code: e.target.value.toUpperCase() })}
            placeholder="Ej: VIP25"
          />
          <Button
            variant="ghost"
            onClick={() => setDiscountData({ ...discountData, code: generateDiscountCode() })}
          >
            Generar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tipo de descuento
          </label>
          <select 
            value={discountData.type}
            onChange={(e) => setDiscountData({ ...discountData, type: e.target.value })}
            className="form-input"
          >
            <option value="percentage">Porcentaje (%)</option>
            <option value="fixed">Monto fijo ($)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Valor del descuento *
          </label>
          <div className="relative">
            <Input
              type="number"
              value={discountData.value}
              onChange={(e) => setDiscountData({ ...discountData, value: e.target.value })}
              placeholder={discountData.type === 'percentage' ? '25' : '100'}
            />
            <span className="absolute right-3 top-2.5 text-gray-500">
              {discountData.type === 'percentage' ? '%' : '$'}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Compra mínima (opcional)
          </label>
          <Input
            type="number"
            value={discountData.minAmount}
            onChange={(e) => setDiscountData({ ...discountData, minAmount: e.target.value })}
            placeholder="500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Válido por (días)
          </label>
          <select 
            value={discountData.expiryDays}
            onChange={(e) => setDiscountData({ ...discountData, expiryDays: e.target.value })}
            className="form-input"
          >
            <option value="3">3 días</option>
            <option value="7">7 días</option>
            <option value="14">14 días</option>
            <option value="30">30 días</option>
          </select>
        </div>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-green-500 mt-0.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h4 className="text-sm font-medium text-green-800">Resumen del descuento</h4>
            <p className="text-sm text-green-700 mt-1">
              <strong>{discountData.code || 'CODIGO'}</strong>: {discountData.value || '0'}{discountData.type === 'percentage' ? '%' : '$'} de descuento
              {discountData.minAmount && ` en compras mayores a $${discountData.minAmount}`}
              , válido por {discountData.expiryDays} días.
            </p>
            <p className="text-sm text-green-700 mt-1">
              Disponible para <strong>{segment.customerCount || 0} clientes</strong> del segmento.
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button 
          variant="secondary"
          onClick={onClose}
          className="flex-1"
        >
          Cancelar
        </Button>
        <Button 
          variant="primary"
          onClick={handleDiscountSubmit}
          className="flex-1"
        >
          Crear descuento
        </Button>
      </div>
    </div>
  );

  // Get modal title based on current step
  const getModalTitle = () => {
    switch (currentStep) {
      case 'email':
        return 'Configurar email marketing';
      case 'discount':
        return 'Crear descuento para segmento';
      default:
        return `Usar el segmento ${segment.name}`;
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={getModalTitle()}
      size={currentStep === 'selection' ? 'md' : 'lg'}
    >
      {currentStep === 'selection' && renderSelection()}
      {currentStep === 'email' && renderEmailConfig()}
      {currentStep === 'discount' && renderDiscountConfig()}
    </Modal>
  );
};

export default UseSegmentModal;