# PROMPT PARA ACTUALIZAR DOCUMENTACIÓN T1 CLIENTES CON MODALES SHOPIFY

## CONTEXTO
Has implementado modales de importación y exportación idénticos a Shopify para T1 Clientes. Necesitas actualizar 3 documentos clave agregando las nuevas reglas y limitaciones basadas en la investigación de la API de Shopify.

## LIMITACIONES ENCONTRADAS EN SHOPIFY (PARA APLICAR A T1):

### IMPORTACIÓN:
- **Tamaño archivo:** 15 MB máximo (CSV/XLSX)
- **Velocidad:** Respeta API rate limits del plan (Basic: 40 req/min, Plus: 80 req/min)
- **Detección duplicados:** Automática por email/teléfono
- **Campos:** Solo estándares (sin metacampos para T1)
- **Rate limits por plan:**
  - Basic/Shopify: 40 requests/min
  - Advanced: 2x límite estándar  
  - Plus: 500% incremento sobre Basic

### EXPORTACIÓN:
- **≤50 clientes:** Descarga automática inmediata
- **>50 clientes:** Descarga en segundo plano (email link)
- **Tamaño máximo:** 15 MB por archivo
- **Campos incluidos:** Estándares + etiquetas (sin metacampos)
- **Formatos:** CSV para Excel, CSV sin formato

### API RATE LIMITS:
- **REST API Basic:** 40 requests/app/store/minute
- **REST API Plus:** 80+ requests/app/store/minute  
- **GraphQL Basic:** 1000 points/minute
- **GraphQL Plus:** Mayor límite según plan

## COMPONENTES IMPLEMENTADOS:
1. **ImportModal.jsx** - Drag & drop, validaciones, opciones Shopify
2. **ExportModal.jsx** - Selección inteligente, formatos, campos incluidos

## MODALES SHOPIFY COMPLETADOS:
- ✅ Import: Mismas 2 opciones que Shopify (sobrescribir, crear segmento)
- ✅ Export: 3 secciones (clientes, campos, formato) como Shopify
- ✅ Sin metacampos (como solicitaste)
- ✅ Drag & drop funcional
- ✅ Estados inteligentes

## DOCUMENTOS A ACTUALIZAR:

### 1. "T1 Clientes - Documento de Alcance de Funcionalidades Completo"
**AGREGAR SECCIÓN:** "2.1 Modal de Importación de Clientes (Shopify Style)"
**AGREGAR SECCIÓN:** "2.2 Modal de Exportación de Clientes (Shopify Style)"

### 2. "T1 Clientes - Documento de Reglas CONSOLIDADO" 
**AGREGAR SECCIÓN:** "10. REGLAS DE IMPORTACIÓN Y EXPORTACIÓN"

### 3. "Guía Completa de Desarrollo - Front Simulado T1 Clientes"
**ACTUALIZAR:** Fases de implementación incluyendo modales
**AGREGAR:** Componentes ImportModal/ExportModal

## INSTRUCCIONES PARA ACTUALIZACIÓN:

1. **Extrae cada documento completo** de tu contexto del proyecto
2. **Agrega las nuevas secciones** con las reglas de Shopify adaptadas a T1
3. **Mantén el formato** y estilo de cada documento
4. **Incluye las limitaciones técnicas** (15MB, rate limits por plan, etc.)
5. **Referencia los componentes** implementados (ImportModal.jsx, ExportModal.jsx)

## REGLAS ESPECÍFICAS A DOCUMENTAR:

### Importación T1:
- Archivo máximo 15MB
- Formatos: CSV, XLSX, XLS
- Velocidad respeta API rate del plan de la tienda
- Drag & drop HTML5 funcional
- 2 opciones: sobrescribir duplicados, crear segmento con etiquetas
- Validación automática de tipos de archivo

### Exportación T1:
- ≤50 registros: descarga automática
- >50 registros: descarga en segundo plano
- Máximo 15MB por archivo
- 3 opciones de selección: seleccionados/página/todos
- 2 formatos: CSV Excel, CSV plano
- Incluye etiquetas de cliente (sin metacampos)

### Componentes Técnicos:
- ImportModal.jsx con useRef y drag events
- ExportModal.jsx con props selectedCount
- Integración en CustomerList.jsx
- Estados manejados correctamente

Usa este contexto para actualizar los 3 documentos agregando las secciones faltantes sobre importación/exportación con las reglas exactas de Shopify adaptadas a T1 Clientes.
