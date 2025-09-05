# 🏪 T1 Clientes Simulator - Front Completo

## 📋 Descripción

Simulador front completo del módulo **T1 Clientes v4.1** con sistema de **Clientes Fusionables** con anclas, **Agrupaciones/Segmentos** estilo Shopify superior, y **Formulario renovado** con compliance fiscal mexicano.

### 🎯 Características Principales

- ✅ **Lista de Clientes** con filtros avanzados y selección múltiple
- ✅ **Formulario Cliente** renovado con campos fiscales SAT-compliant  
- ✅ **Sistema de Segmentos** inspirado en Shopify pero superior
- ✅ **Clientes Fusionables v4.1** con detección automática de ANCLAS
- ✅ **Compliance Fiscal** para LATAM (México, Brasil, Colombia, etc.)
- ✅ **Navegación React Router** completa y funcional
- ✅ **UI/UX Optimizada** para LATAM con datos mock realistas

## 🔧 Tecnologías

- **React 18** + Hooks
- **React Router v6** para navegación
- **Tailwind CSS** para estilos
- **React Hook Form** para formularios
- **Lucide React** para iconos
- **Date-fns** para manejo de fechas

## 🚀 Instalación y Uso

### Pre-requisitos
- Node.js 16+ 
- npm o yarn

### Pasos
```bash
# Clonar el repositorio
git clone [URL_DEL_REPO]
cd t1-clientes-simulator

# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm start

# Compilar para producción
npm run build
```

La aplicación estará disponible en `http://localhost:3000`

## 📱 Funcionalidades Implementadas

### 🧑‍🤝‍🧑 Módulo Principal - Clientes
- **Lista completa** con tabla responsive y paginación
- **Búsqueda avanzada** por ID, email, teléfono, nombre
- **Selección múltiple** con acciones masivas
- **Exportar/Importar** clientes (simulado)
- **Filtros inteligentes** por país, estado, etiquetas
- **Columnas personalizables** estilo Shopify

### 📝 Formulario Cliente Renovado v4.0
- **Layout 2 columnas** estilo Shopify moderno
- **Campos fiscales SAT-compliant** (RFC, régimen, uso CFDI)
- **Validación RFC** en tiempo real con algoritmo SAT
- **Dirección fiscal inteligente** con checkbox automático
- **Configuración fiscal** por cliente (3 opciones)
- **Campos internacionales** (CPF Brasil, RUT Chile, etc.)

### 📊 Sistema de Agrupaciones/Segmentos  
- **Biblioteca de templates** predefinidos para LATAM
- **Editor T1QL** visual + modo texto
- **Criterios fiscales** mexicanos específicos
- **Análisis predictivo** básico integrado
- **Acciones desde segmentos** (Email, Descuentos)
- **Analytics en tiempo real** de cada segmento

### 🔄 **NUEVO - Clientes Fusionables v4.1**
- **Solo casos con ANCLAS** (datos en común) vs Shopify manual
- **Clusters N-a-1** vs pares 1-a-1 de Shopify  
- **6 anclas duras + 6 blandas** (email, tel, RFC, T1pagos, POS, etc.)
- **Union-Find clustering** algorithm inteligente
- **Wizards prerequisitos** para resolver bloqueos automáticamente
- **Rollback 48h** vs irreversible en Shopify
- **ID canónico consistente** (más antiguo) vs variable

## 🌎 Compliance LATAM

### México 🇲🇽
- **RFC validation** con algoritmo SAT oficial
- **Regímenes fiscales** actualizados (601, 612, etc.)
- **Uso CFDI** completo (G01, G03, etc.)
- **Dirección fiscal** vs comercial

### Multi-país
- **Brasil**: CPF, CNPJ validation  
- **Colombia**: NIT, Cédula
- **Argentina**: CUIT, DNI
- **Chile**: RUT validation

## 📊 Datos Mock Incluidos

- **10+ clientes** realistas LATAM
- **Segmentos** predefinidos con criterios T1QL
- **6 clusters** de fusión con diferentes casos
- **Timeline** de eventos por cliente
- **Métodos de pago** locales (PIX, Efecty, etc.)

## 🎨 UI/UX Features

- **Diseño responsive** móvil-first
- **Modo oscuro** preparado (CSS variables)
- **Animaciones** suaves con CSS transitions
- **Estados de carga** y feedback visual
- **Accesibilidad** (ARIA labels, keyboard navigation)
- **Paleta de colores** T1 corporativa

## 📈 Mejoras vs Shopify

| Característica | Shopify | T1 Clientes v4.1 |
|---|---|---|
| **Fusión de clientes** | Manual, pares 1-a-1 | Automática con ANCLAS, clusters N-a-1 |
| **Reversión fusión** | Irreversible | Rollback 48h completo |
| **Detección duplicados** | Ninguna | 12 tipos de anclas duras/blandas |
| **Segmentación** | Básica | T1QL con criterios fiscales |
| **Compliance fiscal** | Limitado | SAT-compliant nativo |
| **Analytics clusters** | No disponible | KPIs específicos integrados |

## 🔗 Estructura del Proyecto

```
src/
├── components/          # Componentes reutilizables
│   ├── ui/             # Componentes base (Table, Button, etc.)
│   ├── customer/       # Específicos de clientes
│   ├── segments/       # Sistema de agrupaciones
│   ├── duplicates/     # Clientes fusionables v4.1
│   └── layout/         # Layout principal y navegación
├── pages/              # Páginas principales
├── hooks/              # Custom hooks
├── data/              # Datos mock y configuraciones
├── utils/             # Utilidades y helpers
└── styles/            # Archivos CSS globales
```

## 🚀 Deploy

### Vercel (Recomendado)
```bash
npm install -g vercel
vercel
```

### Otras opciones
- **Netlify**: Drag & drop de la carpeta `build/`
- **GitHub Pages**: Con GitHub Actions
- **AWS S3**: Static website hosting

## 📝 Licencia

Este es un **simulador de demostración** para propósitos educativos y de testing UX. No incluye funcionalidad backend real.

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Contacto

Para preguntas sobre el proyecto o implementación en producción, contacta al equipo de desarrollo T1.

---

**⚡ ¡Prueba el simulador y descubre el futuro de la gestión de clientes en LATAM!**
