// Componente CustomerCard - Tarjeta de cliente individual
import React from 'react';
import Badge from '../ui/Badge';
import { formatCurrency, formatFullName, formatRelativeDate } from '../../utils/formatters';

const CustomerCard = ({ 
  customer, 
  onClick,
  selected = false,
  onSelect,
  showSelection = false,
  className = '' 
}) => {
  const getBadgeVariant = (level) => {
    const variants = {
      high: 'success',
      medium: 'warning', 
      low: 'error'
    };
    return variants[level] || 'neutral';
  };

  const getLoyaltyColor = (level) => {
    const colors = {
      bronze: 'text-orange-600',
      silver: 'text-gray-500',
      gold: 'text-yellow-500'
    };
    return colors[level] || 'text-gray-400';
  };

  const handleCardClick = (e) => {
    if (e.target.type === 'checkbox') return;
    if (onClick) onClick(customer);
  };

  const handleSelectChange = (e) => {
    if (onSelect) {
      onSelect(customer.id, e.target.checked);
    }
  };

  return (
    <div 
      className={`card hover:shadow cursor-pointer transition-shadow ${
        selected ? 'ring-2 ring-primary' : ''
      } ${className}`}
      onClick={handleCardClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          {/* Header con selección */}
          <div className="flex items-center mb-3">
            {showSelection && (
              <input
                type="checkbox"
                checked={selected}
                onChange={handleSelectChange}
                onClick={(e) => e.stopPropagation()}
                className="mr-3"
              />
            )}
            
            <div className="flex-1">
              <h3 className="subtitle-2 text-primary truncate">
                {formatFullName(customer.name, customer.lastName)}
              </h3>
              <p className="body-3 text-secondary truncate">
                {customer.email}
              </p>
            </div>
          </div>

          {/* Información básica */}
          <div className="space-y-2 mb-4">
            <div className="flex items-center justify-between">
              <span className="body-3 text-secondary">Teléfono:</span>
              <span className="body-3">{customer.phone || 'No disponible'}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="body-3 text-secondary">Total gastado:</span>
              <span className="body-2 font-medium">
                {formatCurrency(customer.totalSpent, customer.country)}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="body-3 text-secondary">Pedidos:</span>
              <span className="body-3">{customer.orderCount}</span>
            </div>
          </div>

          {/* Badges y estado */}
          <div className="flex items-center gap-2 mb-3">
            <Badge variant={getBadgeVariant(customer.t1Score)}>
              {customer.t1Score === 'high' ? 'Alto' : 
               customer.t1Score === 'medium' ? 'Medio' : 'Bajo'} Riesgo
            </Badge>
            
            {customer.loyaltyLevel && (
              <span className={`body-3 font-medium ${getLoyaltyColor(customer.loyaltyLevel)}`}>
                {customer.loyaltyLevel === 'bronze' ? '🥉 Bronce' :
                 customer.loyaltyLevel === 'silver' ? '🥈 Plata' : '🥇 Oro'}
              </span>
            )}
            
            {customer.storeCredit > 0 && (
              <Badge variant="success">
                Crédito: {formatCurrency(customer.storeCredit, customer.country)}
              </Badge>
            )}
          </div>

          {/* Footer con última actividad */}
          <div className="flex items-center justify-between text-muted body-3 pt-3 border-t border-gray-200">
            <span>
              Último pedido: {formatRelativeDate(customer.lastOrderDate)}
            </span>
            <span className="flex items-center">
              {customer.marketingConsent.whatsapp && <span className="mr-1">📱</span>}
              {customer.marketingConsent.email && <span className="mr-1">📧</span>}
              {customer.marketingConsent.sms && <span className="mr-1">💬</span>}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerCard;
