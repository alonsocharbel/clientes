// Página Segments - Gestión de segmentos de clientes
import React, { useState } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { mockSegments } from '../data/mockData';
import { formatDate } from '../utils/formatters';

const Segments = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [segmentName, setSegmentName] = useState('');
  const [segmentType, setSegmentType] = useState('dynamic');

  const columns = [
    {
      key: 'name',
      header: 'Nombre del Segmento',
      render: (value, segment) => (
        <div>
          <div className="font-medium text-primary">{value}</div>
          <div className="text-sm text-secondary">{segment.description}</div>
        </div>
      )
    },
    {
      key: 'criteria',
      header: 'Criterios',
      render: (value) => (
        <code className="text-xs bg-gray-100 px-2 py-1 rounded">
          {value}
        </code>
      )
    },
    {
      key: 'customerCount',
      header: '# Clientes',
      render: (value) => (
        <span className="font-medium">{value.toLocaleString()}</span>
      )
    },
    {
      key: 'type',
      header: 'Tipo',
      render: (value) => (
        <Badge variant={value === 'dynamic' ? 'success' : 'neutral'}>
          {value === 'dynamic' ? 'Dinámico' : value === 'manual' ? 'Manual' : 'Predictivo IA'}
        </Badge>
      )
    },
    {
      key: 'lastUpdated',
      header: 'Última Actualización',
      render: (value) => (
        <span className="text-sm text-secondary">
          {formatDate(value, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
        </span>
      )
    }
  ];

  const handleCreateSegment = () => {
    console.log('Creando segmento:', { name: segmentName, type: segmentType });
    setIsCreateModalOpen(false);
    setSegmentName('');
    setSegmentType('dynamic');
  };

  const predefinedSegments = [
    {
      id: 'vip_ready',
      name: 'Clientes VIP Potenciales',
      description: 'Clientes cerca de alcanzar el nivel VIP',
      icon: '⭐',
      criteria: 'totalSpent > 15000 AND loyaltyLevel = "silver"'
    },
    {
      id: 'at_risk',
      name: 'En Riesgo de Abandono',
      description: 'No han comprado en 180+ días',
      icon: '⚠️',
      criteria: 'lastOrderDate < 180_days_ago'
    },
    {
      id: 'new_buyers',
      name: 'Nuevos Compradores',
      description: 'Clientes registrados en últimos 30 días',
      icon: '🎯',
      criteria: 'createdAt > 30_days_ago'
    },
    {
      id: 'store_credit_eligible',
      name: 'Elegibles para Store Credit',
      description: 'Clientes confiables sin saldo',
      icon: '💰',
      criteria: 't1Score = "high" AND storeCredit = 0'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="heading-1 text-primary mb-2">Segmentos de Clientes</h1>
        <p className="body-1 text-secondary">
          Crea y gestiona segmentos para dirigir campañas de marketing personalizadas
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <div>
          <span className="body-2 text-secondary">
            {mockSegments.length} segmentos creados
          </span>
        </div>
        <Button variant="primary" onClick={() => setIsCreateModalOpen(true)}>
          ➕ Crear Segmento
        </Button>
      </div>

      {/* Segmentos predefinidos */}
      <Card title="Segmentos Listos para Usar" subtitle="Plantillas predefinidas que puedes activar con un clic">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {predefinedSegments.map((segment) => (
            <div key={segment.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center">
                  <span className="text-2xl mr-3">{segment.icon}</span>
                  <div>
                    <h4 className="body-2 font-medium text-primary">{segment.name}</h4>
                    <p className="body-3 text-secondary">{segment.description}</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  Activar
                </Button>
              </div>
              <code className="text-xs bg-gray-100 px-2 py-1 rounded block">
                {segment.criteria}
              </code>
            </div>
          ))}
        </div>
      </Card>

      {/* Segmentos existentes */}
      <Card title="Mis Segmentos" subtitle="Segmentos creados y guardados">
        <Table
          columns={columns}
          data={mockSegments}
          onRowClick={(segment) => console.log('Ver detalles del segmento:', segment.id)}
        />
      </Card>

      {/* Modal crear segmento */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Crear Nuevo Segmento"
        size="lg"
      >
        <div className="space-y-6">
          <div>
            <label className="form-label">Nombre del segmento</label>
            <input
              type="text"
              value={segmentName}
              onChange={(e) => setSegmentName(e.target.value)}
              placeholder="Ej: Clientes Premium CDMX"
              className="form-input"
            />
          </div>

          <div>
            <label className="form-label">Tipo de segmento</label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="segmentType"
                  value="dynamic"
                  checked={segmentType === 'dynamic'}
                  onChange={(e) => setSegmentType(e.target.value)}
                  className="mr-2"
                />
                <div>
                  <span className="body-2 font-medium">Dinámico</span>
                  <p className="body-3 text-secondary">Se actualiza automáticamente cuando los clientes cumplen los criterios</p>
                </div>
              </label>
              
              <label className="flex items-center">
                <input
                  type="radio"
                  name="segmentType"
                  value="static"
                  checked={segmentType === 'static'}
                  onChange={(e) => setSegmentType(e.target.value)}
                  className="mr-2"
                />
                <div>
                  <span className="body-2 font-medium">Estático</span>
                  <p className="body-3 text-secondary">Lista fija de clientes al momento de creación</p>
                </div>
              </label>
            </div>
          </div>

          {/* Constructor de segmentos simplificado */}
          <div>
            <label className="form-label">Criterios del segmento</label>
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="flex items-center gap-2 mb-3">
                <select className="form-input flex-1">
                  <option>Total gastado</option>
                  <option>Número de pedidos</option>
                  <option>Última compra</option>
                  <option>Ubicación</option>
                  <option>Nivel de lealtad</option>
                </select>
                <select className="form-input">
                  <option>mayor que</option>
                  <option>menor que</option>
                  <option>igual a</option>
                  <option>contiene</option>
                </select>
                <input type="text" placeholder="5000" className="form-input" />
              </div>
              
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm">+ Y</Button>
                <Button variant="ghost" size="sm">+ O</Button>
                <Button variant="ghost" size="sm">( )</Button>
              </div>
            </div>
            
            <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded">
              <div className="body-3 text-blue-800">
                📊 Vista previa: ~<strong>42 clientes</strong> cumplen estos criterios
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button 
              variant="secondary" 
              onClick={() => setIsCreateModalOpen(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button 
              variant="primary"
              onClick={handleCreateSegment}
              disabled={!segmentName.trim()}
              className="flex-1"
            >
              Crear Segmento
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Segments;
