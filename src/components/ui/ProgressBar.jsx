// Componente ProgressBar - Barras de progreso T1
import React from 'react';

const ProgressBar = ({
  current,
  max,
  label,
  percentage,
  color = 'primary',
  size = 'md',
  showPercentage = true,
  className = ''
}) => {
  // Calcular porcentaje si no se proporciona
  const calculatedPercentage = percentage !== undefined 
    ? percentage 
    : max > 0 ? (current / max) * 100 : 0;
  
  const clampedPercentage = Math.min(100, Math.max(0, calculatedPercentage));

  const colorClasses = {
    primary: 'bg-t1-red',
    success: 'bg-t1-success',
    warning: 'bg-t1-warning',
    error: 'bg-t1-error'
  };

  const sizeClasses = {
    sm: 'h-2',
    md: 'h-2',
    lg: 'h-3'
  };

  return (
    <div className={`progress-container ${className}`}>
      {label && (
        <div className="flex justify-between items-center mb-2">
          <span className="body-3 text-secondary">{label}</span>
          {showPercentage && (
            <span className="body-3 text-secondary">
              {Math.round(clampedPercentage)}%
            </span>
          )}
        </div>
      )}
      
      <div className={`progress-bar ${sizeClasses[size]}`}>
        <div 
          className={`progress-fill ${colorClasses[color] || colorClasses.primary}`}
          style={{ width: `${clampedPercentage}%` }}
        />
      </div>
      
      {current !== undefined && max !== undefined && (
        <div className="flex justify-between items-center mt-1">
          <span className="body-3 text-muted">{current.toLocaleString()}</span>
          <span className="body-3 text-muted">{max.toLocaleString()}</span>
        </div>
      )}
    </div>
  );
};

export default ProgressBar;
