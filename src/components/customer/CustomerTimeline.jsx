// Componente CustomerTimeline - Timeline de eventos del cliente
import React from 'react';
import Timeline from '../ui/Timeline';
import Card from '../ui/Card';
import { getCustomerTimeline } from '../../data/mockData';

const CustomerTimeline = ({ customerId, className = '' }) => {
  const events = getCustomerTimeline(customerId);
  
  // Si no hay eventos, mostrar algunos eventos mock generales
  const defaultEvents = events.length > 0 ? events : [
    {
      id: 'default_1',
      type: 'customer',
      title: 'Cliente creado',
      description: 'Cuenta registrada en la plataforma',
      date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'completed',
      icon: '👤'
    },
    {
      id: 'default_2', 
      type: 'note',
      title: 'Sin actividad reciente',
      description: 'Este cliente no tiene eventos registrados aún',
      date: new Date().toISOString(),
      status: 'pending',
      icon: '📝'
    }
  ];

  return (
    <Card 
      title="Timeline de Actividad"
      subtitle="Historial completo de eventos del cliente"
      className={className}
      actions={
        <button className="btn btn-ghost btn-sm">
          Ver todos
        </button>
      }
    >
      <Timeline events={defaultEvents} />
      
      {/* Botón para agregar comentario */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex gap-2">
          <input 
            type="text"
            placeholder="Añadir comentario..."
            className="form-input flex-1"
          />
          <button className="btn btn-primary btn-sm">
            Añadir
          </button>
        </div>
      </div>
    </Card>
  );
};

export default CustomerTimeline;
