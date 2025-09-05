// Componente CustomerMetrics - Métricas de cliente individual
import React from 'react';
import Card from '../ui/Card';
import { formatCurrency, formatRelativeDate } from '../../utils/formatters';

const CustomerMetrics = ({ customer, className = '' }) => {
  // Calcular métricas
  const avgOrderValue = customer.orderCount > 0 ? customer.totalSpent / customer.orderCount : 0;
  const daysSinceLastOrder = Math.floor(
    (new Date() - new Date(customer.lastOrderDate)) / (1000 * 60 * 60 * 24)
  );

  const metrics = [
    {
      label: 'LTV (Valor de por vida)',
      value: formatCurrency(customer.totalSpent, customer.country),
      subtitle: 'Total histórico gastado',
      trend: customer.totalSpent > 10000 ? 'up' : 'stable',
      color: 'text-success'
    },
    {
      label: 'AOV (Valor promedio orden)',
      value: formatCurrency(avgOrderValue, customer.country),
      subtitle: `Promedio de ${customer.orderCount} pedidos`,
      trend: avgOrderValue > 1000 ? 'up' : 'down',
      color: avgOrderValue > 1000 ? 'text-success' : 'text-warning'
    },
    {
      label: 'Frecuencia compra',
      value: daysSinceLastOrder < 30 ? 'Alta' : daysSinceLastOrder < 90 ? 'Media' : 'Baja',
      subtitle: `Último pedido hace ${daysSinceLastOrder} días`,
      trend: daysSinceLastOrder < 30 ? 'up' : 'down',
      color: daysSinceLastOrder < 30 ? 'text-success' : daysSinceLastOrder < 90 ? 'text-warning' : 'text-error'
    },
    {
      label: 'Store Credit Disponible',
      value: customer.storeCredit > 0 
        ? formatCurrency(customer.storeCredit, customer.country)
        : 'Sin saldo',
      subtitle: customer.storeCredit > 0 ? 'Disponible para usar' : 'No tiene crédito activo',
      color: customer.storeCredit > 0 ? 'text-success' : 'text-muted'
    },
    {
      label: 'Puntos Lealtad',
      value: customer.loyaltyPoints?.toLocaleString() || '0',
      subtitle: `Nivel ${customer.loyaltyLevel === 'bronze' ? 'Bronce' : 
                      customer.loyaltyLevel === 'silver' ? 'Plata' : 'Oro'}`,
      color: customer.loyaltyPoints > 1000 ? 'text-success' : 'text-warning'
    }
  ];

  const getTrendIcon = (trend) => {
    if (trend === 'up') return <span className="text-success">↗️</span>;
    if (trend === 'down') return <span className="text-error">↘️</span>;
    return <span className="text-muted">➡️</span>;
  };

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${className}`}>
      {metrics.map((metric, index) => (
        <Card key={index} className="h-full">
          <div className="flex flex-col h-full">
            <div className="flex items-start justify-between mb-3">
              <h4 className="body-2 text-secondary font-medium">
                {metric.label}
              </h4>
              {metric.trend && getTrendIcon(metric.trend)}
            </div>
            
            <div className="flex-1">
              <div className={`subtitle-1 font-bold mb-1 ${metric.color}`}>
                {metric.value}
              </div>
              
              <p className="body-3 text-muted">
                {metric.subtitle}
              </p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default CustomerMetrics;
