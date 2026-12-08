# tasks.md — Sistema de Gym (MVP)

**Equipo:** Javier (Líder) · Emilio · Gael · Fernando

## 1. Orden y dependencias

Las tareas se hacen por fases. Una tarea solo empieza cuando las tareas de su columna **Depende de** están terminadas.

```
Fase 1: Preparación del backend
    T-01 → T-02 → T-03 → T-04 → T-05 → T-06 → T-17

Fase 2: Autenticación (backend)            (inicia cuando termina T-05)
    T-05 → T-07 → T-08 → T-09 → T-10 → T-31   (T-10 también requiere T-06 y T-17)
                         T-09 → T-11 → T-12

Fase 3: Clientes (backend)                 (inicia cuando termina T-07)
    T-07 → T-13 → T-14 → T-15 → T-16 → T-18
                                (T-16 también requiere T-11, T-12, T-17 y T-31; T-18 requiere T-10)

Fase 4: Frontend base                      (inicia en paralelo, desde el día 1)
    T-19 → T-20 → T-21 → T-22 y T-23 → T-24   (T-22 y T-23 también requieren T-10)
           T-20 → T-25

Fase 5: Pantallas de clientes              (requiere T-16, T-24 y T-25)
    T-26 ──────────┐
    T-29 ──────────┴→ T-30                  (T-30 también requiere T-31)
    T-27 → T-28

Fase 6: Cierre
    T-32 (requiere T-18, T-28, T-30 y T-31) → T-33
```

**Se pueden hacer en paralelo:**
- La Fase 4 (frontend) no depende del backend hasta conectar las pantallas, así que Fernando puede empezar el día 1.
- Las Fases 2 y 3 avanzan al mismo tiempo: Emilio sigue con T-08 en adelante mientras Gael empieza T-13 en cuanto termina T-07.

## 2. Tareas

### Fase 1 — Preparación del backend

| ID | Tarea | Depende de | Responsable | RF / HU | Condición verificable de terminación |
|---|---|---|---|---|---|
| T-01 | Crear el repositorio y la carpeta `backend/` con la estructura exacta del profesor (`config`, `control`, `docs`, `imagenes`, `middleware`, `modelo`, `postman`, `rutas`, `services`, `app.js`, `index.js`). | — | Javier | — | El árbol de carpetas coincide con la sección 2 de `plan.md` y está en el repositorio. |
| T-02 | Ejecutar `npm init` e instalar las dependencias del backend con las versiones de `plan.md` (express, mongoose, jsonwebtoken, bcrypt, dotenv, cors, nodemon). | T-01 | Javier | — | `npm ls --depth=0` muestra las versiones exactas de `plan.md`. |
| T-03 | Crear `.env` con `PORT`, `MONGO_URI` (vacío hasta T-04), `JWT_SECRET`, `JWT_EXPIRES_IN` y `FRONTEND_URL`; crear `.env.example` con los mismos nombres sin valores, y crear `.gitignore` con `node_modules` y `.env`. | T-02 | Javier | RNF-02 | `git status` no muestra `.env` ni `node_modules`, y sí muestra `.env.example`. |
| T-04 | Crear en MongoDB Atlas el proyecto, el clúster gratuito, el usuario de base de datos y agregar en **Network Access** la IP de los 4 integrantes; compartir la cadena de conexión por mensaje privado y ponerla en `MONGO_URI` del `.env`. | T-03 | Javier | RNF-02 | Cada integrante se conecta al clúster con la cadena de conexión: la prueba de conexión con `node` (dotenv y mongoose) desde `backend` muestra "Conectado a MongoDB". |
| T-05 | Programar `config/db.js` con la conexión a MongoDB Atlas usando `MONGO_URI`. | T-04 | Javier | — | Al arrancar se ve en consola "MongoDB conectado"; con una URI incorrecta se ve el error y el proceso termina. |
| T-06 | Programar `app.js` (JSON, CORS con `FRONTEND_URL`) e `index.js` (conecta a la base de datos y levanta el servidor en `PORT`). | T-05 | Javier | RNF-04 | `npm run dev` arranca sin errores en el puerto del `.env`. |
| T-17 | Programar `middleware/manejoErrores.js`: `ValidationError` → `400`, duplicado (código 11000) → `400` con el mensaje del campo repetido según `err.keyValue`, `CastError` → `400` "Id no válido", error con `status` 404 → `404`, otros → `500` "Error del servidor"; registrarlo al final de `app.js` (las rutas se montan antes). | T-06 | Javier | RF-12, RNF-05 | En Postman, al terminar T-10: correo repetido → `400` "El correo ya está registrado" (CL-01); campos vacíos → `400` (CL-02); todos los errores responden `{ "mensaje": "..." }`. |

### Fase 2 — Autenticación (backend)

| ID | Tarea | Depende de | Responsable | RF / HU | Condición verificable de terminación |
|---|---|---|---|---|---|
| T-07 | Crear `modelo/Usuario.js` con los campos y validaciones de `plan.md` (correo `unique`, `rol` con `enum` y `default: 'recepcionista'`, `password` con `select: false`). | T-05 | Emilio | RF-01 | Crear dos usuarios con el mismo correo genera error de duplicado; `rol` queda en `recepcionista` si no se envía (se comprueba con Postman al terminar T-10). |
| T-08 | Programar `registrar` en `services/authService.js`: revisar correo repetido, hacer el hash con `bcrypt.hash` (10 rondas), forzar el rol `recepcionista` y regresar el usuario sin `password`. | T-07 | Emilio | RF-01, HU-01 | En el Explorador de datos de MongoDB Atlas el campo `password` empieza con `$2b$` y el rol es `recepcionista` aunque se envíe `admin` (CL-04). |
| T-09 | Programar `login` en `services/authService.js`: buscar el usuario con `.select('+password')`, `bcrypt.compare` y `jwt.sign({ id, rol }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })`. | T-08 | Emilio | RF-02, HU-02 | El token generado, pegado en jwt.io, muestra `id`, `rol` y `exp` una hora después de `iat`. |
| T-10 | Crear `control/authControl.js` y `rutas/authRutas.js` con `POST /api/auth/register` y `POST /api/auth/login`, y montarlas en `app.js` antes de `manejoErrores`. | T-06, T-09, T-17 | Emilio | RF-01, RF-02, HU-01, HU-02 | En Postman: register responde `201` sin password; login correcto responde `200` con token; login incorrecto responde `401` "Credenciales incorrectas" (CL-05); correo repetido responde `400` (CL-01). |
| T-11 | Programar `middleware/verificarToken.js` con `jwt.verify` (no `jwt.decode`), revisando primero `TokenExpiredError` y después la firma inválida, y guardar `{ id, rol }` en `req.usuario`. | T-09 | Emilio | RF-04, HU-02 | Se comprueba en Postman al terminar T-16: sin header → `401` "Token no proporcionado" (CL-06); token alterado → `401` "Token inválido" (CL-07); token expirado → `401` "Token expirado" (CL-08). |
| T-12 | Programar `middleware/esAdmin.js` que permita continuar solo si `req.usuario.rol === 'admin'`. | T-11 | Emilio | RF-10, HU-08 | Se comprueba en Postman al terminar T-16: con token de recepcionista responde `403` (CL-14); con token de admin continúa. |
| T-31 | Asignar el rol `admin` a un usuario de prueba en el Explorador de datos de MongoDB Atlas. | T-10 | Javier | RN-05 | El usuario de prueba aparece con `rol: "admin"` en el Explorador de datos de MongoDB Atlas. |

### Fase 3 — Clientes (backend)

| ID | Tarea | Depende de | Responsable | RF / HU | Condición verificable de terminación |
|---|---|---|---|---|---|
| T-13 | Crear `modelo/Cliente.js` con los campos y validaciones de `plan.md`, la referencia `registradoPor` a `Usuario` y los virtuals `estado` y `diasRestantes`. | T-07 | Gael | RF-05, RF-11 | Un cliente con plan inválido o monto 0 no se guarda (CL-10, CL-11); un cliente que vence hoy sale VIGENTE con 0 días restantes (CL-15); al convertirlo a JSON incluye `estado` y `diasRestantes` (se comprueba con Postman al terminar T-16). |
| T-14 | Programar en `services/clienteService.js` la función que calcula `fechaVencimiento` (visita 1, semanal 7, mensual 30, anual 365) y la función `crear`. | T-13 | Gael | RF-05, RF-06, HU-04 | Plan `mensual` con inicio 1 de diciembre da vencimiento 31 de diciembre; `registradoPor` es el id del usuario del token (se comprueba con Postman al terminar T-16). |
| T-15 | Programar en `services/clienteService.js` las funciones `listar`, `obtenerPorId` (con `populate('registradoPor', 'nombre rol')`), `actualizar` (usa `findById` → modificar → `save()`, ignora `registradoPor` y `fechaVencimiento` del cuerpo y recalcula el vencimiento si cambia el plan o la fecha de inicio) y `eliminar`. | T-14 | Gael | RF-07, RF-08, RF-09, RF-10 | Al cambiar el plan de un cliente de `semanal` a `anual`, su `fechaVencimiento` se recalcula (se comprueba con Postman al terminar T-16). |
| T-16 | Crear `control/clienteControl.js` y `rutas/clienteRutas.js` con los 5 endpoints de clientes; aplicar `verificarToken` a todos y `esAdmin` al DELETE; montarlas en `app.js` antes de `manejoErrores`. | T-11, T-12, T-15, T-17, T-31 | Gael | RF-04 a RF-10, HU-04 a HU-08 | En Postman los 5 endpoints responden con los códigos correctos de la sección 3 de `plan.md`; además: sin header → `401` (CL-06), token alterado → `401` (CL-07), token expirado → `401` (CL-08), recepcionista en DELETE → `403` (CL-14), teléfono repetido → `400` (CL-09), id `abc` → `400` (CL-12), id inexistente → `404` (CL-13). |
| T-18 | Crear la colección `postman/gym-api.postman_collection.json` con todos los endpoints y los casos límite CL-01 a CL-17 que aplican a la API. | T-10, T-16 | Gael | — | La colección se importa en Postman y todas sus peticiones responden lo esperado. |

### Fase 4 — Frontend base

| ID | Tarea | Depende de | Responsable | RF / HU | Condición verificable de terminación |
|---|---|---|---|---|---|
| T-19 | Crear el proyecto `frontend/` con Vite + React e instalar `react-router-dom` y `axios` con las versiones de `plan.md`; crear `.env` con `VITE_API_URL`. | — | Fernando | — | `npm run dev` abre la app en `http://localhost:5173` y `npm ls --depth=0` muestra las versiones de `plan.md`. |
| T-20 | Programar `src/api/api.js`: instancia de Axios con `VITE_API_URL`, interceptor que agrega `Authorization: Bearer <token>` e interceptor que, ante `401` (excepto en `POST /auth/login`), cierra la sesión y manda a `/login`. | T-19 | Fernando | RF-04, RF-12, HU-09 | En la pestaña Red del navegador, las peticiones protegidas llevan el header `Authorization`. |
| T-21 | Programar `src/context/AuthContext.jsx`: guarda token y usuario en `localStorage`, y expone `login` y `logout`. | T-20 | Fernando | RF-02, RF-03 | Después de `login`, `localStorage` contiene el token; después de `logout`, ya no. |
| T-22 | Crear la página `Registro.jsx` (nombre, correo, password) conectada a `POST /api/auth/register`. | T-21, T-10 | Fernando | RF-01, HU-01 | Un registro correcto muestra mensaje de éxito y manda a `/login`; un correo repetido muestra "El correo ya está registrado". |
| T-23 | Crear la página `Login.jsx` conectada a `POST /api/auth/login`. | T-21, T-10 | Fernando | RF-02, HU-02 | Con datos correctos entra a `/clientes`; con datos incorrectos muestra "Credenciales incorrectas". |
| T-24 | Crear `RutaProtegida.jsx`, `Navbar.jsx` (nombre del usuario y botón "Cerrar sesión") y las rutas en `App.jsx`. | T-22, T-23 | Fernando | RF-03, HU-03 | Sin sesión, abrir `/clientes` redirige a `/login`; "Cerrar sesión" borra el token y redirige a `/login`. |
| T-25 | Crear el componente `Mensaje.jsx` para mostrar mensajes de éxito y de error de la API. | T-20 | Fernando | RF-12, HU-09 | El componente muestra el texto de `mensaje` que regresa la API en un error `400`. |

### Fase 5 — Pantallas de clientes

| ID | Tarea | Depende de | Responsable | RF / HU | Condición verificable de terminación |
|---|---|---|---|---|---|
| T-26 | Crear la página `ClientesLista.jsx` conectada a `GET /api/clientes`, con nombre, teléfono, plan, vencimiento y estado VIGENTE / VENCIDA; las fechas se muestran con `timeZone: 'UTC'`. | T-16, T-24, T-25 | Fernando | RF-07, RF-11, HU-05 | La lista coincide con los clientes que se ven en el Explorador de datos de MongoDB Atlas, con las mismas fechas, y cada uno muestra su estado correcto. |
| T-27 | Crear la página `ClienteForm.jsx` en modo **crear**, conectada a `POST /api/clientes`. | T-16, T-24, T-25 | Emilio | RF-05, RF-06, HU-04 | Al guardar, el cliente aparece en la lista con su vencimiento calculado; un teléfono repetido muestra el mensaje de error. |
| T-28 | Agregar a `ClienteForm.jsx` el modo **editar**: carga los datos con `GET /api/clientes/:id` y guarda con `PUT /api/clientes/:id`. | T-27 | Emilio | RF-09, HU-07 | Al cambiar el plan y guardar, la lista muestra la nueva fecha de vencimiento. |
| T-29 | Crear la página `ClienteDetalle.jsx` conectada a `GET /api/clientes/:id`, con estado, días restantes y "Registrado por"; las fechas se muestran con `timeZone: 'UTC'`. | T-16, T-24, T-25 | Gael | RF-08, RF-11, HU-06 | El detalle muestra el nombre y el rol de quien registró al cliente; un id inexistente muestra "Cliente no encontrado"; si el usuario que lo registró ya no existe, muestra "Registrado por: No disponible" (CL-16). |
| T-30 | Agregar el botón "Eliminar" en la lista y en el detalle, con confirmación, conectado a `DELETE /api/clientes/:id`. | T-26, T-29, T-31 | Javier | RF-10, HU-08 | Como admin, al confirmar, el cliente desaparece de la lista y de MongoDB; como recepcionista se muestra "No tienes permiso para esta acción". |

### Fase 6 — Cierre

| ID | Tarea | Depende de | Responsable | RF / HU | Condición verificable de terminación |
|---|---|---|---|---|---|
| T-32 | Probar todos los criterios de aceptación de HU-01 a HU-09 de `spec.md` con el frontend y el backend conectados. | T-18, T-28, T-30, T-31 | Javier, Emilio, Gael, Fernando | HU-01 a HU-09 | Todos los criterios de aceptación de `spec.md` se cumplen; también CL-17 (sin conexión a MongoDB → `500` "Error del servidor"), RNF-07 (cada operación del CRUD responde en menos de 2 segundos) y RNF-09 (funciona en Chrome y Edge); los fallos encontrados quedan corregidos. |
| T-33 | Revisar que `spec.md`, `plan.md` y `tasks.md` en `docs/` coincidan con lo que se construyó. | T-32 | Javier | — | Los tres documentos describen los mismos endpoints, modelos y versiones que el código entregado. |

## 3. Resumen por responsable

| Responsable | Tareas |
|---|---|
| Javier (Líder) | T-01, T-02, T-03, T-04, T-05, T-06, T-17, T-30, T-31, T-32, T-33 |
| Emilio | T-07, T-08, T-09, T-10, T-11, T-12, T-27, T-28, T-32 |
| Gael | T-13, T-14, T-15, T-16, T-18, T-29, T-32 |
| Fernando | T-19, T-20, T-21, T-22, T-23, T-24, T-25, T-26, T-32 |
