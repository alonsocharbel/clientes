// Componente LoyaltyPanel - Panel de programa de lealtad
import React, { useState } from 'react';
import Card from '../ui/Card';
import ProgressBar from '../ui/ProgressBar';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Input from '../ui/Input';

const LoyaltyPanel = ({ customer, className = '' }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pointsToAdd, setPointsToAdd] = useState('');
  const [reason, setReason] = useState('');

  // Configuración de niveles
  const loyaltyLevels = {
    bronze: { name: 'Bronce', icon: '🥉', min: 0, max: 1000, color: 'text-orange-600' },
    silver: { name: 'Plata', icon: '🥈', min: 1000, max: 5000, color: 'text-gray-500' },
    gold: { name: 'Oro', icon: '🥇', min: 5000, max: Infinity, color: 'text-yellow-500' }
  };

  const currentLevel = loyaltyLevels[customer.loyaltyLevel] || loyaltyLevels.bronze;
  
  // Calcular progreso al siguiente nivel
  let nextLevel = null;
  let progressToNext = 100;
  
  if (customer.loyaltyLevel === 'bronze') {
    nextLevel = loyaltyLevels.silver;
    progressToNext = (customer.loyaltyPoints / nextLevel.min) * 100;
  } else if (customer.loyaltyLevel === 'silver') {
    nextLevel = loyaltyLevels.gold;
    progressToNext = ((customer.loyaltyPoints - nextLevel.min) / (nextLevel.min - loyaltyLevels.silver.min)) * 100;
  }

  const handleAddPoints = () => {
    console.log('Agregando puntos:', pointsToAdd, reason);
    setIsModalOpen(false);
    setPointsToAdd('');
    setReason('');
  };

  const mockRewards = [
    { id: 1, name: 'Descuento 10%', points: 500, available: customer.loyaltyPoints >= 500 },
    { id: 2, name: 'Envío gratis', points: 750, available: customer.loyaltyPoints >= 750 },
    { id: 3, name: 'Descuento 20%', points: 1500, available: customer.loyaltyPoints >= 1500 },
  ];

  const mockPointsHistory = [
    {
      id: 'hist_1',
      points: 125,
      description: 'Compra pedido #1089',
      date: '2024-11-15T10:35:00Z'
    },
    {
      id: 'hist_2',
      points: 85,
      description: 'Compra pedido #1078',
      date: '2024-11-08T14:20:00Z'
    },
    {
      id: 'hist_3',
      points: -500,
      description: 'Canje: Descuento 10%',
      date: '2024-10-28T11:45:00Z'
    }
  ];

  return (
    <>
      <Card 
        title="Programa de Lealtad"
        subtitle={`Nivel ${currentLevel.name} - ${customer.loyaltyPoints.toLocaleString()} puntos`}
        className={className}
        actions={
          <Button 
            variant="primary" 
            size="sm"
            onClick={() => setIsModalOpen(true)}
          >
            Gestionar Puntos
          </Button>
        }
      >
        {/* Nivel actual y progreso */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center">
              <span className="text-2xl mr-2">{currentLevel.icon}</span>
              <div>
                <div className={`subtitle-2 font-bold ${currentLevel.color}`}>
                  Nivel {currentLevel.name}
                </div>
                <div className="body-3 text-muted">
                  {customer.loyaltyPoints.toLocaleString()} puntos
                </div>
              </div>
            </div>
            
            {nextLevel && (
              <div className="text-right">
                <div className="body-3 text-secondary">Próximo nivel:</div>
                <div className="body-3 font-medium">{nextLevel.name}</div>
              </div>
            )}
          </div>
          
          {nextLevel && (
            <ProgressBar
              current={customer.loyaltyPoints}
              max={nextLevel.min}
              label={`${currentLevel.name} → ${nextLevel.name}`}
              color="warning"
              showPercentage={true}
            />
          )}
        </div>

        {/* Recompensas disponibles */}
        <div className="mb-6">
          <h4 className="body-2 font-medium text-primary mb-3">Recompensas Disponibles</h4>
          <div className="space-y-2">
            {mockRewards.map((reward) => (
              <div 
                key={reward.id}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  reward.available 
                    ? 'border-success bg-green-50' 
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div>
                  <div className="body-2 font-medium">{reward.name}</div>
                  <div className="body-3 text-muted">{reward.points} puntos</div>
                </div>
                <Button 
                  variant={reward.available ? "primary" : "ghost"}
                  size="sm"
                  disabled={!reward.available}
                >
                  {reward.available ? 'Canjear' : 'No disponible'}
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Historial reciente de puntos */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="body-2 font-medium text-primary">Movimientos Recientes</h4>
            <button className="body-3 text-blue-link hover:underline">
              Ver historial completo
            </button>
          </div>
          
          <div className="space-y-2">
            {mockPointsHistory.slice(0, 3).map((movement) => (
              <div key={movement.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                <div className="flex-1">
                  <div className="body-3 text-primary">
                    {movement.description}
                  </div>
                  <div className="body-3 text-muted">
                    {new Date(movement.date).toLocaleDateString('es-ES')}
                  </div>
                </div>
                <div className={`body-3 font-medium ${
                  movement.points > 0 ? 'text-success' : 'text-error'
                }`}>
                  {movement.points > 0 ? '+' : ''}{movement.points.toLocaleString()} pts
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Modal para gestionar puntos */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Gestionar Puntos de Lealtad"
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="Puntos a agregar"
            type="number"
            value={pointsToAdd}
            onChange={(e) => setPointsToAdd(e.target.value)}
            placeholder="0"
            helpText="Ingresa un número positivo para agregar puntos"
            required
          />
          
          <Input
            label="Motivo"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ej: Puntos bonus por cumpleaños"
            required
          />
          
          <div className="flex gap-3 pt-4">
            <Button 
              variant="secondary" 
              onClick={() => setIsModalOpen(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button 
              variant="primary"
              onClick={handleAddPoints}
              disabled={!pointsToAdd || !reason || parseFloat(pointsToAdd) <= 0}
              className="flex-1"
            >
              Agregar Puntos
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default LoyaltyPanel;
