// Componente PurchaseChannels - Muestra canales de compra con hover
import React, { useState } from 'react';

const PurchaseChannels = ({ channels = [] }) => {
  const [isHoverOpen, setIsHoverOpen] = useState(false);
  
  const totalChannels = channels.length;
  const totalOrders = channels.reduce((sum, channel) => sum + channel.orders, 0);

  if (totalChannels === 0) {
    return <span className="text-gray-400">0</span>;
  }

  return (
    <div className="relative inline-block">
      <button
        className="flex items-center gap-1 text-primary hover:text-red-600 transition-colors"
        onMouseEnter={() => setIsHoverOpen(true)}
        onMouseLeave={() => setIsHoverOpen(false)}
        onClick={(e) => e.preventDefault()}
      >
        <span className="font-medium">{totalChannels}</span>
        <svg 
          className="w-3 h-3 text-gray-400" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M19 9l-7 7-7-7" 
          />
        </svg>
      </button>

      {isHoverOpen && (
        <div className="absolute z-50 top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-3 min-w-64">
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-gray-800 mb-2">
              Canales de compra ({totalOrders} pedidos totales)
            </h4>
            {channels.map((channel, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span className="text-sm text-gray-700">{channel.channel}</span>
                </div>
                <span className="text-sm font-medium text-gray-600">
                  {channel.orders} pedido{channel.orders !== 1 ? 's' : ''}
                </span>
              </div>
            ))}
          </div>
          
          {/* Flecha del tooltip */}
          <div className="absolute -top-1 left-3 w-2 h-2 bg-white border-l border-t border-gray-200 rotate-45"></div>
        </div>
      )}
    </div>
  );
};

export default PurchaseChannels;
