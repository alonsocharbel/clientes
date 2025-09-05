// Componente StoreCreditPanel - Panel de store credit
import React, { useState } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import { formatCurrency } from '../../utils/formatters';

const StoreCreditPanel = ({ customer, className = '' }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creditAmount, setCreditAmount] = useState('');
  const [reason, setReason] = useState('');

  const handleAddCredit = () => {
    // Simulación de agregar crédito
    console.log('Agregando crédito:', creditAmount, reason);
    setIsModalOpen(false);
    setCreditAmount('');
    setReason('');
    // En una app real, aquí haríamos la llamada a la API
  };

  const mockMovements = [
    {
      id: 'mov_1',
      type: 'credit',
      amount: 250.00,
      description: 'Compensación por retraso en envío',
      date: '2024-11-15T10:00:00Z'
    },
    {
      id: 'mov_2',
      type: 'debit',
      amount: -100.00,
      description: 'Usado en pedido #1087',
      date: '2024-11-10T14:30:00Z'
    },
    {
      id: 'mov_3',
      type: 'credit',
      amount: 150.00,
      description: 'Devolución por producto defectuoso',
      date: '2024-10-25T09:15:00Z'
    }
  ];

  return (
    <>
      <Card 
        title="Store Credit T1"
        subtitle={customer.storeCredit > 0 ? 'Saldo disponible' : 'Sin saldo activo'}
        className={className}
        actions={
          <Button 
            variant="primary" 
            size="sm"
            onClick={() => setIsModalOpen(true)}
          >
            Agregar Store Credit
          </Button>
        }
      >
        {/* Saldo actual */}
        <div className="text-center py-6 border-b border-gray-200 mb-6">
          <div className="text-4xl font-bold text-success mb-2">
            {formatCurrency(customer.storeCredit, customer.country)}
          </div>
          <div className="body-2 text-secondary">
            {customer.storeCredit > 0 ? 'Disponible para usar' : 'Sin crédito disponible'}
          </div>
        </div>

        {/* Estado */}
        <div className="flex items-center justify-between mb-4">
          <span className="body-2 text-secondary">Estado:</span>
          <span className={`body-2 font-medium ${
            customer.storeCredit > 0 ? 'text-success' : 'text-muted'
          }`}>
            {customer.storeCredit > 0 ? 'Activo' : 'Sin saldo'}
          </span>
        </div>

        {/* Movimientos recientes */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="body-2 font-medium text-primary">Movimientos Recientes</h4>
            <button className="body-3 text-blue-link hover:underline">
              Ver todos
            </button>
          </div>
          
          <div className="space-y-2">
            {mockMovements.slice(0, 3).map((movement) => (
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
                  movement.type === 'credit' ? 'text-success' : 'text-error'
                }`}>
                  {movement.type === 'credit' ? '+' : ''}
                  {formatCurrency(Math.abs(movement.amount), customer.country)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Modal para agregar crédito */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Agregar Store Credit"
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="Monto del crédito"
            type="number"
            value={creditAmount}
            onChange={(e) => setCreditAmount(e.target.value)}
            placeholder="0.00"
            required
          />
          
          <Input
            label="Motivo (opcional)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ej: Compensación por retraso en envío"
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
              onClick={handleAddCredit}
              disabled={!creditAmount || parseFloat(creditAmount) <= 0}
              className="flex-1"
            >
              Agregar Crédito
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default StoreCreditPanel;
