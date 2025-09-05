# Definición de Columnas del Listado Principal de Clientes v4.0

## 📋 COLUMNAS QUE SE MANTIENEN EN EL LISTADO PRINCIPAL

Las siguientes columnas **PERMANECEN VISIBLES** en el listado principal de clientes y pueden ser configuradas por el usuario:

### 1. Nombre del cliente ✅
- **Estado**: SE MANTIENE
- **Descripción**: Nombre completo del cliente
- **Obligatorio**: SÍ (columna fija)
- **Configurable**: NO (siempre visible)

### 2. Suscripción por correo electrónico ✅
- **Estado**: SE MANTIENE
- **Descripción**: Estado de suscripción a emails (Suscrito/No suscrito)
- **Obligatorio**: NO
- **Configurable**: SÍ

### 3. Suscripción por SMS ✅
- **Estado**: SE MANTIENE
- **Descripción**: Estado de suscripción a SMS (Suscrito/No suscrito)
- **Obligatorio**: NO
- **Configurable**: SÍ

### 4. Correo electrónico ✅
- **Estado**: SE MANTIENE
- **Descripción**: Email principal del cliente
- **Obligatorio**: NO
- **Configurable**: SÍ

### 5. Teléfono ✅
- **Estado**: SE MANTIENE
- **Descripción**: Número de teléfono del cliente
- **Obligatorio**: NO
- **Configurable**: SÍ

### 6. Ubicación ✅
- **Estado**: SE MANTIENE
- **Descripción**: Ciudad, estado/país del cliente
- **Obligatorio**: NO
- **Configurable**: SÍ

### 7. Código postal ✅
- **Estado**: SE MANTIENE
- **Descripción**: Código postal de la dirección principal
- **Obligatorio**: NO
- **Configurable**: SÍ

### 8. Pedidos (número de órdenes) ✅
- **Estado**: SE MANTIENE
- **Descripción**: Total de pedidos realizados por el cliente
- **Obligatorio**: NO
- **Configurable**: SÍ

### 9. Importe gastado (lifetime spend) ✅
- **Estado**: SE MANTIENE
- **Descripción**: Total acumulado gastado por el cliente
- **Obligatorio**: NO
- **Configurable**: SÍ

### 10. Idioma del cliente ✅
- **Estado**: SE MANTIENE
- **Descripción**: Idioma preferido del cliente
- **Obligatorio**: NO
- **Configurable**: SÍ

### 11. Fecha en la que se agregó el cliente ✅
- **Estado**: SE MANTIENE
- **Descripción**: Fecha de creación del cliente en el sistema
- **Obligatorio**: NO
- **Configurable**: SÍ

### 12. Store Credit disponible ✅
- **Estado**: SE MANTIENE
- **Descripción**: Saldo disponible en crédito de tienda
- **Obligatorio**: NO
- **Configurable**: SÍ

### 13. Se puede facturar ✅
- **Estado**: SE MANTIENE
- **Descripción**: Indica si el cliente puede recibir facturas
- **Obligatorio**: NO
- **Configurable**: SÍ

### 14. Nivel de lealtad ✅
- **Estado**: SE MANTIENE (para fase 2)
- **Descripción**: Nivel en programa de lealtad
- **Obligatorio**: NO
- **Configurable**: SÍ
- **Nota**: Funcionalidad completa se implementará en fase 2

---

## ❌ COLUMNAS QUE SE ELIMINAN DEL LISTADO PRINCIPAL

Las siguientes columnas **NO APARECEN** en el listado principal de clientes:

### 1. Nota ❌
- **Estado**: ELIMINADA del listado principal
- **Justificación**: Solo permanece en detalle de cliente
- **Implementación**: Remover de columnas configurables
- **Alternativa**: Disponible en vista de detalle del cliente

### 2. Identificación (ID interno de cliente) ❌
- **Estado**: ELIMINADA del listado principal
- **Justificación**: Control interno, no necesario para el seller
- **Implementación**: T1 debe generarlo pero ocultarlo del front
- **Nota**: Se mantiene en back para control interno

### 3. Exento de impuestos ❌
- **Estado**: ELIMINADA del listado principal
- **Justificación**: Se mantiene en base para fase 2 pero no en columnas
- **Implementación**: Remover de columnas configurables
- **Nota**: Dato se mantiene en backend para fase 2

### 4. Se puede fusionar ❌
- **Estado**: ELIMINADA como columna
- **Justificación**: No es información relevante para mostrar en listado
- **Implementación**: Funcionalidad disponible en acciones pero no como columna

### 5. Se puede eliminar ❌
- **Estado**: ELIMINADA como columna
- **Justificación**: No es información relevante para mostrar en listado
- **Implementación**: Funcionalidad disponible en acciones pero no como columna

### 6. Fecha de actualización del cliente ❌
- **Estado**: ELIMINADA del front
- **Justificación**: Se mantiene el dato en back pero se elimina del front
- **Implementación**: Dato permanece en backend, se oculta en interfaz

### 7. Método de pago preferido ❌
- **Estado**: ELIMINADA completamente
- **Justificación**: No es necesaria para el listado principal
- **Implementación**: Remover funcionalidad completa

---

## 🔧 IMPLEMENTACIÓN TÉCNICA

### Componente ColumnCustomizer.jsx
```javascript
const availableColumns = [
  { key: 'name', label: 'Nombre del cliente', mandatory: true, visible: true },
  { key: 'emailSubscription', label: 'Suscripción por correo electrónico', mandatory: false, visible: true },
  { key: 'smsSubscription', label: 'Suscripción por SMS', mandatory: false, visible: true },
  { key: 'email', label: 'Correo electrónico', mandatory: false, visible: true },
  { key: 'phone', label: 'Teléfono', mandatory: false, visible: true },
  { key: 'location', label: 'Ubicación', mandatory: false, visible: true },
  { key: 'zipCode', label: 'Código postal', mandatory: false, visible: false },
  { key: 'orders', label: 'Pedidos', mandatory: false, visible: true },
  { key: 'totalSpent', label: 'Importe gastado', mandatory: false, visible: true },
  { key: 'language', label: 'Idioma del cliente', mandatory: false, visible: false },
  { key: 'createdAt', label: 'Fecha en la que se agregó', mandatory: false, visible: false },
  { key: 'storeCredit', label: 'Store Credit disponible', mandatory: false, visible: false },
  { key: 'canInvoice', label: 'Se puede facturar', mandatory: false, visible: false },
  { key: 'loyaltyLevel', label: 'Nivel de lealtad', mandatory: false, visible: false }
  // NOTA: Columnas eliminadas no aparecen aquí
];
```

### CustomerTable.jsx - Renderizado de Columnas
```javascript
const renderColumnContent = (column, customer) => {
  switch(column.key) {
    case 'name':
      return customer.firstName + ' ' + customer.lastName || customer.email;
    case 'emailSubscription':
      return <Badge variant={customer.emailMarketing ? 'success' : 'secondary'}>
        {customer.emailMarketing ? 'Suscrito' : 'No suscrito'}
      </Badge>;
    case 'smsSubscription':
      return <Badge variant={customer.smsMarketing ? 'success' : 'secondary'}>
        {customer.smsMarketing ? 'Suscrito' : 'No suscrito'}
      </Badge>;
    case 'orders':
      return customer.ordersCount || 0;
    case 'totalSpent':
      return formatCurrency(customer.totalSpent || 0);
    case 'storeCredit':
      return customer.storeCredit > 0 ? 
        <span className="text-green-600">{formatCurrency(customer.storeCredit)}</span> : 
        formatCurrency(0);
    // ... otros casos
    default:
      return customer[column.key] || '-';
  }
};
```

### Configuración por Defecto
```javascript
const defaultVisibleColumns = [
  'name',
  'emailSubscription', 
  'email',
  'phone',
  'location',
  'orders',
  'totalSpent'
];
```

---

## 📊 RESUMEN DE CAMBIOS

### Columnas Mantenidas: 14
- Nombre del cliente
- Suscripción por correo electrónico
- Suscripción por SMS
- Correo electrónico
- Teléfono
- Ubicación
- Código postal
- Pedidos (número de órdenes)
- Importe gastado (lifetime spend)
- Idioma del cliente
- Fecha en la que se agregó el cliente
- Store Credit disponible
- Se puede facturar
- Nivel de lealtad (fase 2)

### Columnas Eliminadas: 7
- Nota → Solo en detalle
- Identificación → Control interno back
- Exento de impuestos → Backend fase 2
- Se puede fusionar → Acción, no columna
- Se puede eliminar → Acción, no columna
- Fecha de actualización → Solo backend
- Método de pago preferido → Eliminada completamente

### Impacto en UX
- **Simplificación**: Menos columnas = interfaz más limpia
- **Foco**: Solo información relevante para decisiones del seller
- **Performance**: Menos datos a cargar y renderizar
- **Configurabilidad**: Mantiene flexibilidad con 14 columnas configurables

---

## ✅ CHECKLIST DE IMPLEMENTACIÓN

### Frontend Updates
- [ ] Actualizar `availableColumns` en ColumnCustomizer.jsx
- [ ] Remover columnas eliminadas de CustomerTable.jsx
- [ ] Actualizar configuración por defecto
- [ ] Actualizar mock data para testing
- [ ] Verificar responsive design con nuevas columnas

### Backend Updates  
- [ ] Mantener campos eliminados en base de datos
- [ ] Actualizar API responses para excluir campos del front
- [ ] Mantener `customer_id` interno pero no enviarlo al front
- [ ] Preparar campos de fase 2 en backend

### Testing
- [ ] Verificar que columnas eliminadas no aparecen
- [ ] Confirmar que funcionalidades se mantienen en detalle
- [ ] Validar configuración de columnas funciona correctamente
- [ ] Probar performance con datasets grandes

---

**Documento creado**: 3 de septiembre, 2025  
**Versión**: 4.0  
**Responsable**: Sistema T1 Clientes  
**Estado**: Listo para implementación
