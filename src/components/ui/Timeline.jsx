// Componente Timeline - Línea de tiempo T1
import React from 'react';
import { formatRelativeDate } from '../../utils/formatters';

const Timeline = ({
  events = [],
  className = ''
}) => {
  const getIconForEventType = (type) => {
    const icons = {
      order: '📦',
      payment: '💳',
      shipping: '🚛',
      communication: '📧',
      loyalty: '⭐',
      alert: '⚠️',
      note: '📝',
      default: '•'
    };
    
    return icons[type] || icons.default;
  };

  const getStatusColor = (status) => {
    const colors = {
      success: 'text-t1-success',
      completed: 'text-t1-success',
      delivered: 'text-t1-success',
      opened: 'text-t1-success',
      failed: 'text-t1-error',
      disputed: 'text-t1-error',
      pending: 'text-t1-warning',
      processing: 'text-t1-warning',
      default: 'text-t1-text-secondary'
    };
    
    return colors[status] || colors.default;
  };

  if (events.length === 0) {
    return (
      <div className={`text-center py-8 text-muted ${className}`}>
        No hay eventos para mostrar
      </div>
    );
  }

  return (
    <div className={`timeline ${className}`}>
      {events.map((event, index) => (
        <div key={event.id || index} className="timeline-item">
          <div className="timeline-icon">
            <span className="text-sm">
              {getIconForEventType(event.type)}
            </span>
          </div>
          
          <div className="timeline-content">
            <div className="timeline-date">
              {formatRelativeDate(event.date)}
            </div>
            
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="body-2 font-medium text-primary mb-1">
                  {event.title}
                </h4>
                {event.description && (
                  <p className="body-3 text-secondary">
                    {event.description}
                  </p>
                )}
              </div>
              
              {event.status && (
                <span className={`body-3 font-medium ${getStatusColor(event.status)}`}>
                  {event.status}
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Timeline;
