// Modal unificado para comunicación masiva (Email, WhatsApp, SMS)
import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const CommunicationModal = ({ 
  isOpen, 
  onClose, 
  selectedCustomers = [], 
  onSend 
}) => {
  const [formData, setFormData] = useState({
    channels: ['email'],
    subject: '',
    message: '',
    scheduled: false,
    date: '',
    time: '',
    variables: {
      usePersonalization: true
    }
  });

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setFormData({
        channels: ['email'],
        subject: '',
        message: '',
        scheduled: false,
        date: '',
        time: '',
        variables: {
          usePersonalization: true
        }
      });
    }
  }, [isOpen]);

  const handleChannelToggle = (channel) => {
    setFormData(prev => {
      const channels = prev.channels.includes(channel)
        ? prev.channels.filter(ch => ch !== channel)
        : [...prev.channels, channel];
      
      // At least one channel must be selected
      if (channels.length === 0) {
        return prev;
      }
      
      return { ...prev, channels };
    });
  };

  const handleFieldChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSend = () => {
    if (!formData.subject.trim() || !formData.message.trim()) {
      alert('Por favor completa el asunto y el mensaje');
      return;
    }

    if (formData.channels.length === 0) {
      alert('Selecciona al menos un canal de comunicación');
      return;
    }

    if (formData.scheduled && (!formData.date || !formData.time)) {
      alert('Por favor completa la fecha y hora para el envío programado');
      return;
    }

    // Calculate recipients by channel
    const recipientsByChannel = formData.channels.map(channel => {
      let validRecipients = 0;
      
      selectedCustomers.forEach(customer => {
        if (channel === 'email' && customer.email && customer.marketingSubscriptions?.includes('email')) {
          validRecipients++;
        } else if (channel === 'whatsapp' && customer.phone && customer.marketingSubscriptions?.includes('whatsapp')) {
          validRecipients++;
        } else if (channel === 'sms' && customer.phone && customer.marketingSubscriptions?.includes('sms')) {
          validRecipients++;
        }
      });
      
      return { channel, count: validRecipients };
    });

    const payload = {
      ...formData,
      customerIds: selectedCustomers.map(c => c.id),
      recipientsByChannel
    };

    onSend(payload);
    onClose();
  };

  const getChannelIcon = (channel) => {
    switch (channel) {
      case 'email': return '📧';
      case 'whatsapp': return '💬';
      case 'sms': return '📱';
      default: return '📩';
    }
  };

  const getChannelName = (channel) => {
    switch (channel) {
      case 'email': return 'Email';
      case 'whatsapp': return 'WhatsApp';
      case 'sms': return 'SMS';
      default: return channel;
    }
  };

  const getValidRecipientsCount = (channel) => {
    return selectedCustomers.filter(customer => {
      if (channel === 'email') {
        return customer.email && customer.marketingSubscriptions?.includes('email');
      } else if (channel === 'whatsapp') {
        return customer.phone && customer.marketingSubscriptions?.includes('whatsapp');
      } else if (channel === 'sms') {
        return customer.phone && customer.marketingSubscriptions?.includes('sms');
      }
      return false;
    }).length;
  };

  const getCharacterLimit = () => {
    if (formData.channels.includes('sms')) {
      return 160; // SMS character limit
    }
    return null; // No limit for email/whatsapp
  };

  const characterLimit = getCharacterLimit();
  const messageLength = formData.message.length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Enviar comunicación a ${selectedCustomers.length} cliente${selectedCustomers.length !== 1 ? 's' : ''}`}
      size="lg"
    >
      <div className="space-y-6">
        {/* Channel Selection */}
        <div>
          <label className="form-label">Canales de comunicación</label>
          <div className="space-y-3">
            {['email', 'whatsapp', 'sms'].map(channel => {
              const validCount = getValidRecipientsCount(channel);
              const isSelected = formData.channels.includes(channel);
              
              return (
                <label key={channel} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      className="mr-3" 
                      checked={isSelected}
                      onChange={() => handleChannelToggle(channel)}
                    />
                    <span className="text-xl mr-3">{getChannelIcon(channel)}</span>
                    <div>
                      <div className="body-2 font-medium">{getChannelName(channel)}</div>
                      <div className="body-3 text-secondary">
                        {validCount} de {selectedCustomers.length} cliente{selectedCustomers.length !== 1 ? 's' : ''} suscrito{validCount !== 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>
                  {validCount < selectedCustomers.length && (
                    <span className="badge badge-warning text-xs">
                      {selectedCustomers.length - validCount} sin suscripción
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </div>

        {/* Subject */}
        <div>
          <label className="form-label">
            Asunto
            {formData.channels.includes('sms') && (
              <span className="text-xs text-secondary ml-2">(No aplica para SMS)</span>
            )}
          </label>
          <input 
            type="text" 
            className="form-input"
            placeholder="Ingresa el asunto del mensaje"
            value={formData.subject}
            onChange={(e) => handleFieldChange('subject', e.target.value)}
            disabled={formData.channels.length === 1 && formData.channels[0] === 'sms'}
          />
        </div>

        {/* Message */}
        <div>
          <label className="form-label">
            Mensaje
            {characterLimit && (
              <span className={`text-xs ml-2 ${
                messageLength > characterLimit ? 'text-red-600' : 'text-secondary'
              }`}>
                ({messageLength}/{characterLimit} caracteres)
              </span>
            )}
          </label>
          <textarea 
            className="form-input min-h-32"
            placeholder="Escribe tu mensaje aquí..."
            rows={6}
            value={formData.message}
            onChange={(e) => handleFieldChange('message', e.target.value)}
            maxLength={characterLimit || undefined}
          />
          
          <div className="flex items-center justify-between mt-2">
            <div className="body-3 text-secondary">
              Variables disponibles: {'{nombre}'}, {'{email}'}, {'{pedidos}'}, {'{gastado}'}
            </div>
            <label className="flex items-center text-sm">
              <input
                type="checkbox"
                checked={formData.variables.usePersonalization}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  variables: { ...prev.variables, usePersonalization: e.target.checked }
                }))}
                className="mr-2"
              />
              Personalizar mensajes
            </label>
          </div>
        </div>

        {/* Scheduling */}
        <div>
          <label className="flex items-center mb-3">
            <input 
              type="checkbox" 
              className="mr-2" 
              checked={formData.scheduled}
              onChange={(e) => handleFieldChange('scheduled', e.target.checked)}
            />
            <span className="body-2">Programar envío</span>
          </label>
          
          {formData.scheduled && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Fecha</label>
                <input 
                  type="date" 
                  className="form-input" 
                  value={formData.date}
                  onChange={(e) => handleFieldChange('date', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <label className="form-label">Hora</label>
                <input 
                  type="time" 
                  className="form-input" 
                  value={formData.time}
                  onChange={(e) => handleFieldChange('time', e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        {/* Preview */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="body-2 font-medium mb-3">Vista previa</h4>
          
          {/* Channel Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            {formData.channels.map(channel => {
              const validCount = getValidRecipientsCount(channel);
              return (
                <div key={channel} className="bg-white p-3 rounded border text-center">
                  <div className="text-2xl mb-1">{getChannelIcon(channel)}</div>
                  <div className="body-3 font-medium">{getChannelName(channel)}</div>
                  <div className="body-3 text-secondary">{validCount} destinatarios</div>
                </div>
              );
            })}
          </div>

          {/* Message Preview */}
          <div className="bg-white p-3 rounded border">
            <div className="body-3 font-medium mb-1">
              Asunto: {formData.subject || '[Sin asunto]'}
            </div>
            <div className="body-3 text-secondary mb-2">
              Mensaje: {formData.message || '[Sin contenido]'}
            </div>
            
            {formData.scheduled && formData.date && formData.time && (
              <div className="body-3 text-blue-600">
                🕰️ Programado para: {new Date(`${formData.date}T${formData.time}`).toLocaleString('es')}
              </div>
            )}
          </div>

          {/* Variables Preview */}
          {formData.variables.usePersonalization && (
            <div className="mt-3 p-3 bg-blue-50 rounded border">
              <div className="body-3 text-blue-800 mb-1">
                ℹ️ Los mensajes serán personalizados para cada cliente
              </div>
              <div className="body-3 text-blue-700">
                Ejemplo para María Rodríguez: "{formData.message.replace('{nombre}', 'María')}"
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t">
          <Button 
            variant="secondary" 
            onClick={onClose}
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button 
            variant="primary" 
            onClick={handleSend}
            className="flex-1"
            disabled={
              !formData.subject.trim() || 
              !formData.message.trim() || 
              formData.channels.length === 0 ||
              (characterLimit && messageLength > characterLimit)
            }
          >
            {formData.scheduled ? 'Programar comunicación' : 'Enviar comunicación'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default CommunicationModal;