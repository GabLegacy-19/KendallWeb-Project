# KendallWeb

> Plataforma web universitaria para la compra, gestión y asesoría de productos agrícolas y agroquímicos.

[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://www.java.com/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=20232A)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=FFD62E)](https://vite.dev/)
[![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)](https://cloudinary.com/)
[![Gemini](https://img.shields.io/badge/Google%20Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)

[![Licencia](https://img.shields.io/badge/Licencia-Ver%20LICENSE-blueviolet?style=flat-square)](LICENSE)
[![Estado](https://img.shields.io/badge/Estado-Academico-orange?style=flat-square)](#alcances-y-limitaciones)

---

## Tabla de contenido

- [Descripción del proyecto](#descripción-del-proyecto)
- [Propuesta de valor](#propuesta-de-valor)
- [Funcionalidades](#funcionalidades)
- [Arquitectura](#arquitectura)
- [Tecnologías](#tecnologías)
- [Seguridad](#seguridad)
- [Ejecución del proyecto](#ejecución-del-proyecto)
- [Variables de entorno](#variables-de-entorno)
- [Pruebas y compilación](#pruebas-y-compilación)
- [Base de datos](#base-de-datos)
- [Alcances y limitaciones](#alcances-y-limitaciones)
- [Trabajo futuro](#trabajo-futuro)
- [Equipo colaborativo](#equipo-colaborativo)

## Descripción del proyecto

**KendallWeb** es una aplicación web full-stack desarrollada como proyecto universitario colaborativo. Integra un catálogo de productos agrícolas, administración de inventario, gestión de pedidos, perfiles por rol, seguimiento de entregas, chat interno y recomendaciones asistidas por inteligencia artificial.

El objetivo es ofrecer una solución digital que represente el flujo real de una tienda agropecuaria, desde la consulta de productos hasta la compra y el seguimiento posterior, incorporando separación de responsabilidades entre clientes, empleados y administradores.

## Propuesta de valor

- Centralizar el catálogo y el inventario en una API única.
- Facilitar la compra y el seguimiento de pedidos desde una interfaz web.
- Permitir que administradores y empleados gestionen operaciones mediante permisos diferenciados.
- Incorporar asistencia mediante Google Gemini con contexto del catálogo disponible.
- Integrar almacenamiento de imágenes con Cloudinary.
- Aplicar migraciones versionadas para mantener la estructura de la base de datos.

## Funcionalidades

### Invitado y cliente

- Navegación por categorías y productos.
- Búsqueda y consulta del catálogo.
- Registro e inicio de sesión.
- Carrito de compras y creación de pedidos.
- Historial y seguimiento de pedidos.
- Solicitud de cancelación.
- Perfil de usuario.
- Chat con empleados.
- Recomendaciones de productos mediante IA.

### Empleado

- Consulta de pedidos asignados y pedidos del día.
- Actualización de estados de pedidos.
- Registro de seguimiento.
- Gestión de solicitudes de cancelación.
- Atención de conversaciones con clientes.
- Consulta y reposición de inventario.
- Gestión operativa de productos.

### Administrador

- Administración de usuarios y estados.
- Gestión de roles y zonas.
- Gestión de almacenes e inventario.
- Alertas de bajo stock.
- Creación y edición del catálogo.
- Gestión de empleados y solicitudes.
- Revisión de operaciones y solicitudes.

## Arquitectura

```text
React + TypeScript (Vite)
        |
        | HTTP REST / Bearer JWT
        v
Spring Boot 4
Spring Security + JWT
        |
        +--> Spring Data JPA
        |       |
        |       v
        |    PostgreSQL
        |
        +--> Flyway
        +--> Cloudinary
        +--> Google Gemini API
        +--> WebSocket / STOMP / SockJS
```

La arquitectura separa el frontend del backend. El backend expone controladores REST organizados por dominio y usa JPA para persistencia. Las comunicaciones en tiempo real utilizan WebSocket con STOMP y SockJS.

## Tecnologías

| Capa | Tecnología | Uso principal |
|---|---|---|
| Frontend | React 19 y TypeScript | Interfaces, estados y componentes por rol |
| Desarrollo frontend | Vite 8 | Servidor de desarrollo y empaquetado |
| Estilos | CSS y Bootstrap 5 | Diseño responsive y componentes visuales |
| Backend | Java 21 y Spring Boot 4 | API REST y servicios de negocio |
| Seguridad | Spring Security y JJWT | Autenticación, autorización y JWT |
| Persistencia | Spring Data JPA y Hibernate | Acceso y mapeo de datos |
| Base de datos | PostgreSQL | Persistencia relacional |
| Migraciones | Flyway | Versionado del esquema |
| Tiempo real | WebSocket, STOMP y SockJS | Comunicación de chat |
| Imágenes | Cloudinary | Carga y administración de imágenes |
| Inteligencia artificial | Google Gemini API | Asesoría y recomendaciones según el catálogo |
| Construcción frontend | npm | Dependencias y scripts |
| Construcción backend | Maven Wrapper | Compilación y ejecución |

## Seguridad

- Las contraseñas se almacenan mediante `BCryptPasswordEncoder`.
- La autenticación usa tokens JWT enviados en el encabezado `Authorization: Bearer <token>`.
- La sesión backend es stateless.
- Los endpoints cuentan con autorización por rol: `CLIENTE`, `EMPLEADO` y `ADMIN`.
- El catálogo público admite consultas GET sin autenticación; las operaciones sensibles requieren rol o autenticación.
- CORS está restringido a orígenes locales durante el entorno de desarrollo.
- Las solicitudes de chat WebSocket pasan por una validación mediante canal interceptado.
- Las entradas deben validarse antes de exponerse en producción.

> **Importante para el repositorio público:** el proyecto incluye valores de ejemplo en su configuración local y datos sembrados para desarrollo. Antes de desplegarlo, reemplácense todas las credenciales por variables de entorno, elimínense o cambiénse las cuentas de demostración y roténse cualquier secreto que haya sido expuesto.

## Ejecución del proyecto

### Requisitos

- JDK 21
- Node.js 20.19+ o 22+
- npm
- PostgreSQL 15+ recomendado
- Cuenta opcional de Google Gemini
- Cuenta opcional de Cloudinary

### 1. Crear la base de datos

```sql
CREATE DATABASE kendallweb_db;
```

### 2. Configurar y ejecutar el backend

Desde PowerShell, en la raíz del repositorio:

```powershell
cd backend

$env:DB_URL = "jdbc:postgresql://localhost:5432/kendallweb_db"
$env:DB_USERNAME = "postgres"
$env:DB_PASSWORD = "TU_CONTRASENA"
$env:JWT_SECRET = "UN_SECRETO_LARGO_Y_ALEATORIO"
$env:JWT_EXPIRATION_MINUTES = "1440"

$env:GEMINI_API_KEY = "TU_CLAVE_GEMINI"
$env:GEMINI_MODEL = "gemini-2.5-flash"

$env:CLOUDINARY_CLOUD_NAME = "TU_CLOUD_NAME"
$env:CLOUDINARY_API_KEY = "TU_API_KEY"
$env:CLOUDINARY_API_SECRET = "TU_API_SECRET"

.\mvnw.cmd spring-boot:run
```

El backend queda disponible en `http://localhost:8080`.

Al iniciarse, Flyway crea o actualiza el esquema y ejecuta las migraciones ubicadas en `backend/src/main/resources/db/migration`.

### 3. Configurar y ejecutar el frontend

En otra terminal:

```powershell
cd frontend
npm install
npm run dev
```

Vite mostrará la URL local de acceso, normalmente `http://localhost:5173`.

### 4. Configuración opcional del frontend

Para apuntar el frontend a otro backend, cree `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:8080/api
```

## Variables de entorno

| Variable | Descripción |
|---|---|
| `DB_URL` | URL JDBC de PostgreSQL |
| `DB_USERNAME` | Usuario de PostgreSQL |
| `DB_PASSWORD` | Contraseña de PostgreSQL |
| `JWT_SECRET` | Clave privada utilizada para firmar JWT |
| `JWT_EXPIRATION_MINUTES` | Duración del token en minutos |
| `GEMINI_API_KEY` | API Key de Google Gemini |
| `GEMINI_MODEL` | Modelo Gemini utilizado, por ejemplo `gemini-2.5-flash` |
| `CLOUDINARY_CLOUD_NAME` | Nombre del cloud de Cloudinary |
| `CLOUDINARY_API_KEY` | API key de Cloudinary |
| `CLOUDINARY_API_SECRET` | API secret de Cloudinary |
| `VITE_API_URL` | Dirección base del backend desde el frontend |

## Pruebas y compilación

Backend:

```powershell
cd backend
.\mvnw.cmd test
.\mvnw.cmd clean package
```

Frontend:

```powershell
cd frontend
npm run lint
npm run build
npm run preview
```

## Base de datos

El esquema está gestionado mediante Flyway y incluye entidades relacionadas con:

- Usuarios y roles.
- Zonas y almacenes.
- Categorías y productos.
- Inventario y movimientos.
- Pedidos y detalles.
- Estados y seguimientos.
- Pagos y cancelaciones.
- Mensajes de chat.

Hibernate está configurado con validación del esquema mediante `spring.jpa.hibernate.ddl-auto=validate`; los cambios estructurales deben realizarse mediante nuevas migraciones Flyway.

## Alcances y limitaciones

### Alcance actual

- Aplicación académica full-stack ejecutable de forma local.
- Flujos principales de catálogo, compra, pedido y administración.
- Separación visual y funcional de tres roles operativos.
- Integraciones externas configurables.
- Migraciones versionadas y arquitectura por capas.

### Limitaciones

- El módulo de pagos simula operaciones; no está integrado con una pasarela real.
- Las recomendaciones dependen de disponibilidad y consumo de una API externa.
- La implementación actual está enfocada en un despliegue académico/local.
- No incluye recuperación avanzada de contraseñas, MFA ni auditoría completa.
- No incluye pruebas E2E exhaustivas ni métricas de rendimiento en producción.
- La configuración de CORS está orientada principalmente a localhost.
- Las cuentas o datos sembrados son de demostración y deben revisarse antes de publicar o desplegar.

## Trabajo futuro

- Integrar una pasarela de pagos real.
- Incorporar pruebas unitarias, de integración y E2E.
- Mejorar observabilidad con métricas y trazabilidad.
- Agregar notificaciones por correo o push.
- Implementar recuperación y cambio seguro de contraseñas.
- Añadir auditoría de operaciones sensibles.
- Configurar despliegues automatizados y separación de entornos.
- Mejorar administración de permisos con políticas granulares.
- Desarrollar paneles de reportes e indicadores.

## Licencia

Este proyecto está bajo la Licencia MIT - mira el archivo [LICENSE](LICENSE) para más detalles.
