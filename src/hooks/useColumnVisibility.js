// Hook para manejar la visibilidad de columnas en la tabla de clientes
// Actualizado v4.0 con definición exacta de columnas del listado principal
import { useState, useEffect } from 'react';
import PurchaseChannels from '../components/customer/PurchaseChannels';

// DEFINICIÓN COMPLETA DE COLUMNAS SEGÚN v4.0
// SE MANTIENEN: 14 columnas configurables
// SE ELIMINAN: Nota, Identificación, Exento de impuestos, Se puede fusionar, 
//             Se puede eliminar, Fecha de actualización, Método de pago preferido
export const ALL_COLUMNS = [
  // Columna obligatoria (siempre visible)
  { 
    key: 'name', 
    label: 'Nombre del cliente', 
    required: true,
    render: (value, customer) => (
      <div className="font-medium text-primary">
        {`${customer.name} ${customer.lastName}` || customer.email}
      </div>
    )
  },
  
  // Columnas por defecto (visibles inicialmente)
  {
    key: 'emailSubscription',
    label: 'Suscripción por correo electrónico',
    default: true,
    render: (value, customer) => {
      const isSubscribed = customer.marketingSubscriptions?.includes('email');
      return (
        <span className={`badge ${isSubscribed ? 'badge-success' : 'badge-neutral'} text-xs`}>
          {isSubscribed ? 'Suscrito' : 'No suscrito'}
        </span>
      );
    }
  },
  {
    key: 'email',
    label: 'Correo electrónico',
    default: true,
    render: (value, customer) => (
      <div className="text-sm">{customer.email}</div>
    )
  },
  {
    key: 'phone',
    label: 'Teléfono',
    default: true,
    render: (value, customer) => (
      <div className="text-sm">{customer.phone || 'No disponible'}</div>
    )
  },
  {
    key: 'location',
    label: 'Ubicación',
    default: true,
    render: (value, customer) => {
      // Obtener ubicación de las direcciones
      const defaultAddress = customer.addresses?.find(addr => addr.isDefault) || customer.addresses?.[0];
      if (defaultAddress) {
        return (
          <div className="text-sm">
            {defaultAddress.city && defaultAddress.country ? 
              `${defaultAddress.city}, ${defaultAddress.country}` : 
              'No disponible'
            }
          </div>
        );
      }
      return <div className="text-sm">No disponible</div>;
    }
  },
  {
    key: 'orders',
    label: 'Pedidos (número de órdenes)',
    default: true,
    render: (value, customer) => (
      <span className="font-medium">{customer.orderCount || 0}</span>
    )
  },
  {
    key: 'totalSpent',
    label: 'Importe gastado (lifetime spend)',
    default: true,
    render: (value, customer) => (
      <span className="font-medium">
        {new Intl.NumberFormat('es-MX', { 
          style: 'currency', 
          currency: customer.country === 'BR' ? 'BRL' : 'MXN'
        }).format(customer.totalSpent || 0)}
      </span>
    )
  },

  // Nuevas columnas agregadas
  {
    key: 'origin',
    label: 'Origen',
    default: true,
    render: (value, customer) => {
      const originBadgeColor = {
        'T1POS': 'badge-info',
        'Tienda en línea': 'badge-success',
        'T1envíos': 'badge-warning',
        'T1Pagos': 'badge-primary',
        'MercadoLibre': 'badge-neutral',
        'Amazon': 'badge-warning',
        'Shein': 'badge-neutral',
        'Walmart': 'badge-info',
        'Sears': 'badge-neutral'
      };
      
      return (
        <span className={`badge text-xs ${originBadgeColor[customer.origin] || 'badge-neutral'}`}>
          {customer.origin || 'N/A'}
        </span>
      );
    }
  },
  {
    key: 'purchaseChannels',
    label: 'Canales de compra',
    default: true,
    render: (value, customer) => (
      <PurchaseChannels channels={customer.purchaseChannels || []} />
    )
  },
  
  // Columnas opcionales (no visibles por defecto)
  {
    key: 'smsSubscription',
    label: 'Suscripción por SMS',
    default: false,
    render: (value, customer) => {
      const isSubscribed = customer.marketingSubscriptions?.includes('sms');
      return (
        <span className={`badge ${isSubscribed ? 'badge-success' : 'badge-neutral'} text-xs`}>
          {isSubscribed ? 'Suscrito' : 'No suscrito'}
        </span>
      );
    }
  },
  {
    key: 'zipCode',
    label: 'Código postal',
    default: false,
    render: (value, customer) => {
      const defaultAddress = customer.addresses?.find(addr => addr.isDefault) || customer.addresses?.[0];
      return (
        <div className="text-sm">
          {defaultAddress?.zipCode || '-'}
        </div>
      );
    }
  },
  {
    key: 'language',
    label: 'Idioma del cliente',
    default: false,
    render: (value, customer) => (
      <div className="text-sm">
        {customer.language || (customer.country === 'MX' ? 'es' : customer.country === 'BR' ? 'pt' : 'es')}
      </div>
    )
  },
  {
    key: 'createdAt',
    label: 'Fecha en la que se agregó el cliente',
    default: false,
    render: (value, customer) => (
      <div className="text-sm">
        {new Date(customer.createdAt).toLocaleDateString('es')}
      </div>
    )
  },
  {
    key: 'storeCredit',
    label: 'Store Credit disponible (fase 2)',
    default: false,
    render: (value, customer) => (
      <span className={`font-medium ${customer.storeCredit > 0 ? 'text-success' : ''}`}>
        {new Intl.NumberFormat('es-MX', { 
          style: 'currency', 
          currency: customer.country === 'BR' ? 'BRL' : 'MXN'
        }).format(customer.storeCredit || 0)}
      </span>
    )
  },
  {
    key: 'saldoTienda',
    label: 'Saldo en tienda',
    default: false,
    render: (value, customer) => {
      // Calcular saldo en tienda basado en puntos de lealtad convertidos
      const saldoTienda = (customer.loyaltyPoints || 0) * 0.10; // 1 punto = $0.10
      return (
        <span className={`font-medium ${saldoTienda > 0 ? 'text-success' : ''}`}>
          {new Intl.NumberFormat('es-MX', { 
            style: 'currency', 
            currency: customer.country === 'BR' ? 'BRL' : 'MXN'
          }).format(saldoTienda)}
        </span>
      );
    }
  },
  {
    key: 'canInvoice',
    label: 'Se puede facturar',
    default: false,
    render: (value, customer) => {
      // Verificar si tiene datos fiscales completos
      const canInvoice = customer.fiscalData && customer.fiscalData.rfc && customer.fiscalData.regimenFiscal;
      return (
        <span className="text-lg">
          {canInvoice ? '✓' : '✗'}
        </span>
      );
    }
  },
  {
    key: 'loyaltyLevel',
    label: 'Nivel de lealtad',
    default: false,
    render: (value, customer) => (
      <span className={`badge ${
        customer.loyaltyLevel === 'gold' ? 'badge-warning' : 
        customer.loyaltyLevel === 'silver' ? 'badge-neutral' : 
        'badge-neutral'
      }`}>
        {customer.loyaltyLevel === 'gold' ? '🥇 Oro' : 
         customer.loyaltyLevel === 'silver' ? '🥈 Plata' : 
         '🥉 Bronce'}
      </span>
    )
  }
  // COLUMNAS ELIMINADAS EN v4.0 (ya no aparecen):
  // - note: Solo permanece en detalle de cliente
  // - identification: Control interno T1, no visible al seller
  // - taxExempt: Se mantiene en backend para fase 2, no en columnas
  // - canMerge: Funcionalidad disponible en acciones, no como columna
  // - canDelete: Funcionalidad disponible en acciones, no como columna  
  // - updatedAt: Se mantiene en backend, eliminada del front
  // - paymentMethod: Eliminada completamente
];

// Columnas por defecto que se muestran inicialmente (9 más importantes)
const DEFAULT_VISIBLE_COLUMNS = [
  'name',
  'emailSubscription', 
  'email',
  'phone',
  'location',
  'orders',
  'totalSpent',
  'origin',
  'purchaseChannels'
];

const STORAGE_KEY = 'T1_customer_columns_visibility_v4_1'; // Incrementado para forzar reset

export const useColumnVisibility = () => {
  // Forzar reset de configuración para mostrar las nuevas columnas
  useEffect(() => {
    const currentVersion = 'v4_1_force_reset';
    const storedVersion = localStorage.getItem('T1_columns_version');
    
    if (storedVersion !== currentVersion) {
      // Limpiar cualquier configuración anterior
      localStorage.removeItem('T1_customer_columns_visibility_v4');
      localStorage.removeItem('T1_customer_columns_visibility_v4_1');
      localStorage.setItem('T1_columns_version', currentVersion);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_VISIBLE_COLUMNS));
    }
  }, []);
  
  const [visibleColumns, setVisibleColumns] = useState(() => {
    // Usar siempre las columnas por defecto para garantizar que las nuevas columnas aparezcan
    return DEFAULT_VISIBLE_COLUMNS;
  });

  // Guardar en localStorage cuando cambien las columnas
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(visibleColumns));
  }, [visibleColumns]);

  const toggleColumn = (columnKey) => {
    const column = ALL_COLUMNS.find(col => col.key === columnKey);
    
    // No permitir ocultar columnas obligatorias
    if (column?.required) {
      return;
    }

    setVisibleColumns(prev => {
      if (prev.includes(columnKey)) {
        // Asegurar que siempre haya al menos 2 columnas visibles (incluyendo obligatorias)
        const requiredCount = ALL_COLUMNS.filter(col => col.required).length;
        if (prev.length <= requiredCount + 1) {
          return prev;
        }
        return prev.filter(key => key !== columnKey);
      } else {
        // Limitar a máximo 12 columnas según especificación
        if (prev.length >= 12) {
          return prev;
        }
        return [...prev, columnKey];
      }
    });
  };

  const resetToDefault = (defaultColumns = DEFAULT_VISIBLE_COLUMNS) => {
    setVisibleColumns(defaultColumns);
  };

  const reorderColumns = (fromIndex, toIndex) => {
    setVisibleColumns(prev => {
      const newOrder = [...prev];
      const [removed] = newOrder.splice(fromIndex, 1);
      newOrder.splice(toIndex, 0, removed);
      return newOrder;
    });
  };

  // Obtener configuración de columnas visibles
  const getVisibleColumnsConfig = () => {
    return ALL_COLUMNS
      .filter(col => visibleColumns.includes(col.key))
      .sort((a, b) => {
        const aIndex = visibleColumns.indexOf(a.key);
        const bIndex = visibleColumns.indexOf(b.key);
        return aIndex - bIndex;
      });
  };

  return {
    visibleColumns,
    toggleColumn,
    resetToDefault,
    reorderColumns,
    getVisibleColumnsConfig,
    allColumns: ALL_COLUMNS,
    defaultColumns: DEFAULT_VISIBLE_COLUMNS
  };
};

export default useColumnVisibility;