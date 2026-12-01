# App Calificaciones · Corte 4 (Ionic + Vue + Capacitor)

Aplicación móvil híbrida del **ejercicio 22 – Calificaciones**, desarrollada con **Ionic 9 + Vue 3 + TypeScript**
y empaquetada para Android con **Capacitor 8**. Sigue la arquitectura hexagonal (dominio, aplicación, adaptadores
y punto de entrada) y consume el API REST del ejercicio desplegado en Render.

Parte de la app base `user-admin-vuejs-ionic-app` del curso (fork de `arrietajohn/user-admin-vuejs-ionic-app`)
y la adapta al ejercicio 22.

- **API REST (backend, arquitectura hexagonal en Spring Boot):** https://calificaciones-gorozco.onrender.com
  (repositorio `users-management-microservice`).
- **Base de datos:** TiDB Cloud (MySQL, gratuito en internet).
- **APK lista para instalar:** [`apk/AppCalificaciones.apk`](apk/AppCalificaciones.apk)

## Requerimientos del corte y cómo se cumplen

| Requerimiento | Dónde está |
|---|---|
| 1. BD en un motor relacional gratuito en internet | TiDB Cloud (MySQL), usada por el API en Render |
| 2. CRUD de las 2 tablas | **Calificaciones:** pestaña *Notas* (crear, listar, editar, eliminar). **Usuario:** pestaña *Usuarios* y *Crear cuenta* |
| 3. Dos reportes parametrizados por tabla | Pestaña *Reportes* (ver abajo) |
| 4. Login | Usuario **o** correo + contraseña, con token JWT |
| 5. Recordatorio de clave por email | *¿Olvidaste tu contraseña?* → el API envía una contraseña temporal por correo (Brevo) |

### Tablas

- **Usuario:** `username`, `password`, `nombre`, `email` (más `rol` y `estado` para la administración).
- **Calificaciones:** `id`, `fecha`, `estudiante`, `docente`, `asignatura`, `carrera`, `universidad`, `periodo`,
  `actividadEvaluada`, `porcentaje` (0–100), `nota` (0.0–5.0).

### Reportes

| Tabla | Reporte | Parámetros | Resultado |
|---|---|---|---|
| Calificaciones | Por estudiante | estudiante, periodo (opcional) | Detalle de notas y **nota definitiva ponderada** por asignatura (Σ nota × %), con estado Aprobada / Reprobada / En curso |
| Calificaciones | Por asignatura | asignatura, docente (opcional), nota mínima y máxima | Detalle, promedio, nota más alta y más baja, aprobados y reprobados (≥ 3.0) |
| Usuario | Por rol y estado | rol, estado | Usuarios filtrados y totales por rol y por estado |
| Usuario | Búsqueda | campo (usuario, nombre o correo) y texto | Usuarios que coinciden y totales |

Los reportes de usuarios requieren rol **Administrador** o **Revisor** (el API solo permite a esos roles listar usuarios).

## Requisitos para ejecutarla

- [Node.js](https://nodejs.org) 22.12 o superior (incluye npm).
- Para Android: [JDK 21](https://adoptium.net) y [Android Studio](https://developer.android.com/studio) con un emulador o un celular.

## Instalación y ejecución

```bash
git clone https://github.com/GabrielaOrozcoGarcia/user-admin-vuejs-ionic-app.git
cd user-admin-vuejs-ionic-app
npm ci
npm run build
```

### En el navegador

```bash
npm run dev
```

Abrir http://localhost:5174. Vite redirige `/api` al API de Render (ver `vite.config.ts`).

> Render (plan gratuito) se duerme tras 15 minutos sin uso: la primera petición puede tardar cerca de un minuto.

### En Android (emulador o celular)

```bash
npm run cap:sync     # compila la app web y la copia al proyecto android/
npm run android      # abre la carpeta android/ en Android Studio
```

En Android Studio: esperar la sincronización de Gradle, crear un dispositivo en **Device Manager** y pulsar **Run ▶**.
Para generar la APK: **Build → Build App Bundle(s) / APK(s) → Build APK(s)**
(queda en `android/app/build/outputs/apk/debug/app-debug.apk`).

Desde la terminal también se puede generar con:

```bash
cd android
./gradlew assembleDebug
```

### Configuración (opcional)

Copiar `.env.example` a `.env` para cambiar la URL del API:

```
VITE_API_BASE_URL=/api
VITE_NATIVE_API_BASE_URL=https://calificaciones-gorozco.onrender.com/api
API_PROXY_TARGET=https://calificaciones-gorozco.onrender.com
```

## Uso

1. **Crear una cuenta** desde la pantalla de inicio de sesión. La cuenta queda *Pendiente*.
2. Un **Administrador** entra a *Usuarios → Editar*, cambia el estado a *Activo* y guarda.
3. Iniciar sesión con el **usuario o el correo** y la contraseña.
4. *Notas*: registrar, consultar, editar y eliminar calificaciones.
5. *Reportes*: elegir el reporte, llenar los parámetros y pulsar **Generar reporte**.
6. Si se olvida la contraseña: *¿Olvidaste tu contraseña?* → escribir el correo → llega una contraseña temporal.

## Estructura (arquitectura hexagonal)

```
src/
├── domain/            Modelos (User, Calificacion), value objects, reglas y puertos de salida
├── application/       Casos de uso (CRUD, login, recuperar clave, reportes), DTOs y mappers
├── adapters/          Adaptadores HTTP hacia el API REST y almacenamiento de la sesión
├── bootstrap/         Inyección de dependencias y arranque nativo (Capacitor)
└── entrypoint/gui/    Interfaz Ionic + Vue: vistas, rutas y estilos
android/               Proyecto Android generado por Capacitor
apk/                   APK compilada
```

## Tecnologías

Ionic 9 · Vue 3 · TypeScript · Vite 7 · Capacitor 8 · Spring Boot (API) · TiDB Cloud (MySQL) · Brevo (correo) · Render (despliegue)
