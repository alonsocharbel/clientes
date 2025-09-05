// Componente Card - Sistema de tarjetas T1
import React from 'react';

const Card = ({
  children,
  title,
  subtitle,
  className = '',
  actions,
  ...props
}) => {
  return (
    <div className={`card ${className}`} {...props}>
      {(title || subtitle || actions) && (
        <div className="card-header">
          <div>
            {title && <h3 className="card-title">{title}</h3>}
            {subtitle && <p className="text-secondary body-2 mt-1">{subtitle}</p>}
          </div>
          {actions && <div>{actions}</div>}
        </div>
      )}
      
      <div className="card-content">
        {children}
      </div>
    </div>
  );
};

export default Card;
