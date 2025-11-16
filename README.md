# Sistema de Cotización de Eventos - TypeScript SPA

Sistema web profesional desarrollado en TypeScript como **Single Page Application (SPA)** para gestionar cotizaciones de eventos con panel de administrador y base de datos SQLite.

## 🚀 Características

- ✅ **TypeScript** - Código tipado y seguro
- ✅ **SPA (Single Page Application)** - Arquitectura moderna sin recargas de página
- ✅ **Router Client-Side** - Navegación fluida con History API
- ✅ **Componentes Modulares** - Código organizado y reutilizable
- ✅ **Diseño UI Moderno** - Interfaz profesional y responsive
- ✅ **Base de datos SQLite** - Persistencia de datos
- ✅ **API REST** - Backend con Express y TypeScript
- ✅ **Panel de Administrador** - Gestión de cotizaciones aceptadas
- ✅ **Autenticación** - Sistema de login seguro
- ✅ **Responsive Design** - Adaptado a todos los dispositivos

## 📋 Requisitos

- Node.js (versión 18 o superior)
- npm (incluido con Node.js)

## 🔧 Instalación

1. Instalar las dependencias:
```bash
npm install
```

2. Compilar TypeScript:
```bash
npm run build
```

## ▶️ Uso

### Desarrollo
```bash
npm run dev
```
Esto compila TypeScript en modo watch y ejecuta el servidor con nodemon.

### Producción
```bash
npm start
```

El servidor iniciará en `http://localhost:3000`

## 🔑 Credenciales de Administrador

- **Usuario:** `admin`
- **Contraseña:** `admin123`

## 📁 Estructura del Proyecto

```
.
├── src/
│   ├── server.ts          # Servidor Express (TypeScript)
│   ├── database.ts        # Configuración de base de datos
│   ├── types/
│   │   └── index.ts       # Tipos e interfaces compartidos
│   └── client/
│       ├── app.ts         # Aplicación principal SPA
│       ├── types.ts       # Tipos del cliente
│       ├── components/
│       │   ├── CotizacionPage.ts  # Componente de cotización
│       │   ├── LoginPage.ts        # Componente de login
│       │   └── AdminPage.ts        # Componente de administrador
│       └── utils/
│           └── router.ts  # Router simple para SPA
├── dist/                  # Código compilado del servidor (JavaScript)
├── public/
│   └── js/
│       └── client/        # JavaScript compilado del cliente
│           ├── app.js     # Aplicación principal
│           └── components/ # Componentes compilados
├── index.html             # Único punto de entrada HTML (SPA)
├── styles.css             # Estilos modernos
├── tsconfig.json          # Configuración TypeScript (servidor)
├── tsconfig.client.json   # Configuración TypeScript (cliente)
└── package.json           # Dependencias
```

## 🎨 Diseño UI Moderno

- **Paleta de colores profesional** - Sistema de colores basado en Slate y Amber
- **Tipografía Inter** - Fuente moderna y legible
- **Espaciado consistente** - Sistema de 8px
- **Sombras sutiles** - Efectos de profundidad profesionales
- **Transiciones suaves** - Animaciones con cubic-bezier
- **Responsive** - Adaptado a móviles, tablets y desktop

## 🔌 API Endpoints

### POST /api/login
Iniciar sesión como administrador
```json
{
  "username": "admin",
  "password": "admin123"
}
```

### POST /api/logout
Cerrar sesión (requiere autenticación)

### POST /api/cotizaciones
Guardar una cotización aceptada
```json
{
  "nombreCliente": "Juan Pérez",
  "fechaEvento": "2024-01-15",
  "numeroPersonas": 25,
  "tipoSalon": "Coworking",
  "items": [...],
  "total": 5000.00
}
```

### GET /api/cotizaciones
Obtener todas las cotizaciones aceptadas (requiere autenticación)

### GET /api/estadisticas
Obtener estadísticas de cotizaciones (requiere autenticación)

## 🛠️ Scripts Disponibles

- `npm run build` - Compilar TypeScript (servidor y cliente)
- `npm run build:server` - Compilar solo el servidor
- `npm run build:client` - Compilar solo el cliente
- `npm start` - Ejecutar servidor en producción
- `npm run dev` - Modo desarrollo con watch

## 📝 Notas

- La base de datos SQLite se crea automáticamente al iniciar el servidor
- El administrador por defecto se crea automáticamente si no existe
- Las contraseñas se almacenan con hash bcrypt
- Los tokens de sesión se almacenan en memoria del servidor
- Los archivos TypeScript se compilan a JavaScript en `dist/` y `public/js/`

## 🎯 Tecnologías

- **Backend:** Node.js, Express, TypeScript
- **Base de datos:** SQLite3
- **Frontend:** TypeScript, SPA Architecture, History API, ES Modules
- **Autenticación:** bcryptjs, tokens de sesión
- **Estilos:** CSS Variables, Flexbox, Grid
- **Arquitectura:** Single Page Application (SPA) con router client-side
