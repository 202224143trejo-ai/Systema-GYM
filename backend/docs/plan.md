# plan.md — Sistema de Gym (MVP)

## 1. Arquitectura

Arquitectura **cliente-servidor** de tres partes:

```
┌──────────────────────┐   HTTP + JSON    ┌──────────────────────┐   Mongoose   ┌───────────────┐
│  Frontend            │  Authorization:  │  Backend             │ ───────────► │  MongoDB      │
│  React + Vite        │  Bearer <token>  │  Node.js + Express   │              │  (usuarios,   │
│  (navegador)         │ ───────────────► │  API REST            │ ◄─────────── │   clientes)   │
│                      │                  │                      │              │  MongoDB Atlas│
└──────────────────────┘ ◄─────────────── └──────────────────────┘              └───────────────┘
```

**Capas del backend** (cada petición pasa en este orden):

```
rutas/ → middleware/ (verificar token, verificar admin) → control/ → services/ → modelo/ → MongoDB
                                                                                  ↓
                                   middleware/ (manejo de errores) ← cualquier error
```

| Capa | Responsabilidad |
|---|---|
| `rutas/` | Define la URL y el método HTTP de cada endpoint, y qué middleware aplica. |
| `middleware/` | Verifica el JWT, verifica el rol de admin y centraliza el manejo de errores. |
| `control/` | Recibe la petición, llama al servicio y responde con el código HTTP correcto. |
| `services/` | Lógica de negocio: hash de contraseña, firma del JWT, cálculo de vencimiento. |
| `modelo/` | Schemas de Mongoose con sus validaciones. |

## 2. Módulos frontend/backend

### Backend (estructura definida por el profesor)

```
backend/
├── config/
│   └── db.js                     # Conexión a MongoDB Atlas con Mongoose
├── control/
│   ├── authControl.js            # registrar, login
│   └── clienteControl.js         # crear, listar, obtener, actualizar, eliminar
├── docs/
│   ├── spec.md
│   ├── plan.md
│   └── tasks.md
├── imagenes/                     # Se conserva por la estructura; no se usa en el MVP
├── middleware/
│   ├── verificarToken.js         # jwt.verify: firma y expiración
│   ├── esAdmin.js                # Solo rol admin
│   └── manejoErrores.js          # Respuestas de error uniformes
├── modelo/
│   ├── Usuario.js
│   └── Cliente.js
├── node_modules/
├── postman/
│   └── gym-api.postman_collection.json
├── rutas/
│   ├── authRutas.js              # /api/auth
│   └── clienteRutas.js           # /api/clientes
├── services/
│   ├── authService.js            # Hash bcrypt, comparar, firmar JWT
│   └── clienteService.js         # CRUD y cálculo de fecha de vencimiento
├── .env
├── .env.example                  # Mismas variables sin valores (sí se sube a Git)
├── .gitignore
├── app.js                        # Configura Express: JSON, CORS, rutas, manejo de errores
├── index.js                      # Conecta a MongoDB y levanta el servidor
├── package-lock.json
└── package.json
```

| Módulo backend | Archivos | RF que cubre |
|---|---|---|
| Autenticación | `authRutas.js`, `authControl.js`, `authService.js`, `Usuario.js` | RF-01, RF-02 |
| Protección | `verificarToken.js`, `esAdmin.js` | RF-04, RF-10 |
| Clientes | `clienteRutas.js`, `clienteControl.js`, `clienteService.js`, `Cliente.js` | RF-05 a RF-11 |
| Errores | `manejoErrores.js` | RF-12 (lado servidor) |

### Frontend

```
frontend/
├── src/
│   ├── api/
│   │   └── api.js                # Axios: URL base, envía el Bearer token, detecta 401 (excepto en el login)
│   ├── context/
│   │   └── AuthContext.jsx       # Guarda token y usuario; login y logout
│   ├── components/
│   │   ├── RutaProtegida.jsx     # Redirige al login si no hay sesión
│   │   ├── Navbar.jsx            # Nombre del usuario y botón de cerrar sesión
│   │   ├── Mensaje.jsx           # Mensajes de éxito y de error
│   │   └── BotonEliminar.jsx     # Eliminar con confirmación (lista y detalle)
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Registro.jsx
│   │   ├── ClientesLista.jsx     # Lista con estado VIGENTE / VENCIDA
│   │   ├── ClienteForm.jsx       # Crear y editar
│   │   └── ClienteDetalle.jsx
│   ├── App.jsx                   # Rutas de la aplicación
│   └── main.jsx
├── .env                          # VITE_API_URL
├── .env.example                  # VITE_API_URL de ejemplo (sí se sube a Git)
├── index.html
├── package.json
└── vite.config.js
```

| Pantalla | Ruta | ¿Protegida? | HU |
|---|---|---|---|
| Registro | `/registro` | No | HU-01 |
| Login | `/login` | No | HU-02 |
| Lista de clientes | `/clientes` | Sí | HU-03, HU-05, HU-08 |
| Nuevo cliente | `/clientes/nuevo` | Sí | HU-04 |
| Detalle de cliente | `/clientes/:id` | Sí | HU-06, HU-08 |
| Editar cliente | `/clientes/:id/editar` | Sí | HU-07 |

## 3. Endpoints

URL base: `http://localhost:<PORT>/api`

| Método | Ruta | Protección | Cuerpo (JSON) | Respuesta correcta | Errores | RF |
|---|---|---|---|---|---|---|
| POST | `/auth/register` | Pública | `nombre`, `correo`, `password` | `201` — `mensaje` y `usuario` (sin password) | `400` | RF-01 |
| POST | `/auth/login` | Pública | `correo`, `password` | `200` — `token` y `usuario` (id, nombre, correo, rol) | `400`, `401` | RF-02 |
| GET | `/clientes` | Token | — | `200` — lista de clientes | `401` | RF-07, RF-11 |
| GET | `/clientes/:id` | Token | — | `200` — cliente con `registradoPor` (populate: nombre, rol) | `400`, `401`, `404` | RF-08, RF-11 |
| POST | `/clientes` | Token | `nombre`, `telefono`, `correo`, `plan`, `monto`, `fechaInicio` | `201` — `mensaje` y `cliente` creado | `400`, `401` | RF-05, RF-06 |
| PUT | `/clientes/:id` | Token | Campos a modificar (se ignoran `registradoPor` y `fechaVencimiento`) | `200` — `mensaje` y `cliente` actualizado | `400`, `401`, `404` | RF-09, RF-06 |
| DELETE | `/clientes/:id` | Token + admin | — | `200` — "Cliente eliminado" | `400`, `401`, `403`, `404` | RF-10 |

**Formato de error** (igual en todos los endpoints):

```json
{ "mensaje": "El teléfono ya está registrado" }
```

## 4. Flujo de autenticación JWT

**Registro**
1. El frontend envía `nombre`, `correo` y `password` a `POST /api/auth/register`.
2. `authService` revisa que el correo no exista, hace el hash de la contraseña con `bcrypt.hash` (10 rondas) y guarda el usuario con rol `recepcionista`, ignorando cualquier rol enviado.
3. Quita el `password` del usuario creado (`select: false` solo aplica en las búsquedas) y responde `201` sin la contraseña.

**Inicio de sesión**
1. El frontend envía `correo` y `password` a `POST /api/auth/login`.
2. `authService` busca el usuario por correo con `.select('+password')` (porque el campo tiene `select: false`) y compara con `bcrypt.compare`.
3. Si no coincide, responde `401` "Credenciales incorrectas".
4. Si coincide, firma el token con `jwt.sign({ id, rol }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })`.
5. Responde `200` con `token` y los datos del usuario.
6. El frontend guarda el token y el usuario en `localStorage` mediante `AuthContext`.

**Petición protegida**
1. `api.js` agrega el header `Authorization: Bearer <token>` a cada petición.
2. `verificarToken.js` revisa que exista el header y que empiece con `Bearer `; si no, responde `401` "Token no proporcionado".
3. Ejecuta `jwt.verify(token, JWT_SECRET)`, que **verifica la firma y la expiración**. No se usa `jwt.decode`, porque solo lee el contenido sin comprobar que el token sea auténtico.
4. Primero revisa si expiró (`TokenExpiredError`) y responde `401` "Token expirado"; si no expiró y la firma no es válida, responde `401` "Token inválido". El orden importa porque `TokenExpiredError` es un tipo de `JsonWebTokenError`.
5. Si es válido, guarda `{ id, rol }` en `req.usuario` y continúa.
6. En `DELETE`, `esAdmin.js` revisa `req.usuario.rol === 'admin'`; si no, responde `403`.

**Cierre de sesión y expiración**
1. Al cerrar sesión, `AuthContext` borra el token y el usuario de `localStorage` y redirige a `/login`.
2. Si cualquier petición responde `401`, el interceptor de `api.js` hace lo mismo, excepto en `POST /auth/login`, para que se vea el mensaje "Credenciales incorrectas".

## 5. Modelos MongoDB

### Usuario (`modelo/Usuario.js`) — colección `usuarios`

| Campo | Tipo | Validaciones |
|---|---|---|
| `nombre` | String | `required`, `trim` |
| `correo` | String | `required`, `unique`, `lowercase`, `trim`, formato de correo |
| `password` | String | `required`, mínimo 6 caracteres (antes del hash); se guarda como hash bcrypt; `select: false` |
| `rol` | String | `enum: ['admin', 'recepcionista']`, `default: 'recepcionista'` |
| `createdAt`, `updatedAt` | Date | Automáticos (`timestamps: true`) |

### Cliente (`modelo/Cliente.js`) — colección `clientes`

| Campo | Tipo | Validaciones |
|---|---|---|
| `nombre` | String | `required`, `trim` |
| `telefono` | String | `required`, `unique`, `trim`, 10 dígitos |
| `correo` | String | Opcional, `lowercase`, `trim`, formato de correo |
| `plan` | String | `required`, `enum: ['visita', 'semanal', 'mensual', 'anual']`, mensaje "Plan no válido" |
| `monto` | Number | `required`, `min: 0.01`, mensaje "El monto debe ser mayor a 0" |
| `fechaInicio` | Date | `required` |
| `fechaVencimiento` | Date | `required`; la calcula `clienteService`, no se recibe del formulario; al actualizar se usa `findById` → modificar → `save()` para recalcularla y para que corran las validaciones |
| `registradoPor` | ObjectId | `required`, `ref: 'Usuario'`; se toma de `req.usuario.id` |
| `createdAt`, `updatedAt` | Date | Automáticos (`timestamps: true`) |
| `estado` | Virtual | `VIGENTE` o `VENCIDA` (no se guarda; se calcula al responder) |
| `diasRestantes` | Virtual | Días entre hoy y `fechaVencimiento`; mínimo 0 (no se guarda) |

## 6. Relación entre los dos schemas

```
Usuario (1) ───────────────< Cliente (N)
   _id  ◄──────────────────  registradoPor
```

- **Tipo:** uno a muchos. Un usuario registra a muchos clientes; cada cliente tiene exactamente un usuario que lo registró.
- **Implementación:** referencia (`ObjectId` con `ref: 'Usuario'`), no documento embebido, porque el usuario existe por sí mismo y se usa para el login.
- **Uso:** en `GET /api/clientes/:id` se aplica `populate('registradoPor', 'nombre rol')` para mostrar "Registrado por: <nombre> (<rol>)".
- **Justificación en el dominio:** permite saber qué persona del personal dio de alta a cada cliente.

## 7. Tecnologías

| Tecnología | Versión | Uso |
|---|---|---|
| Node.js | 26.14.0 (LTS) | Entorno de ejecución del backend |
| npm | La incluida con Node.js 26.14.0 | Gestor de paquetes |
| Express | 5.3.0 | Servidor y API REST |
| MongoDB Atlas | Clúster gratuito (Free / M0) con MongoDB 8.0 | Base de datos en la nube |
| Mongoose | 9.13.1 | Schemas, validaciones y relación entre modelos |
| jsonwebtoken | 9.0.3 | Firmar y verificar el JWT |
| bcrypt | 6.0.0 | Hash de contraseñas |
| dotenv | 18.0.10 | Variables de entorno |
| cors | 2.8.6 | Permitir peticiones solo desde el frontend |
| nodemon | 3.1.14 (desarrollo) | Reinicio automático del servidor |
| React | 19.3.1 | Interfaz de usuario |
| React DOM | 19.3.1 | Renderizado en el navegador |
| Vite | 8.4.0 | Creación y servidor de desarrollo del frontend |
| @vitejs/plugin-react | 6.3.0 | Soporte de React en Vite |
| React Router DOM | 7.18.7 | Navegación entre pantallas |
| Axios | 1.21.1 | Consumo de la API |
| Postman | 12.34.2 | Pruebas de la API |
| Explorador de datos de MongoDB Atlas | — (en el navegador) | Revisar los datos y asignar el rol admin |
| Jira Cloud | — | Gestión de tareas del sprint |

**Variables de entorno del backend (`.env`):**

```
PORT=4000
MONGO_URI=mongodb+srv://<usuario>:<contraseña>@<cluster>.mongodb.net/gym?retryWrites=true&w=majority
JWT_SECRET=<clave secreta larga>
JWT_EXPIRES_IN=1h
FRONTEND_URL=http://localhost:5173
```

## 8. Decisiones

| # | Decisión | Motivo |
|---|---|---|
| D-01 | Solo dos modelos: Usuario y Cliente. | El proyecto pide dos schemas reales; el Usuario cuenta como uno. |
| D-02 | Los datos de la membresía van dentro del Cliente. | Evita un tercer modelo y aun así permite saber si la membresía está vigente. |
| D-03 | Relación por referencia (`registradoPor`), no embebida. | El Usuario es una entidad independiente que se usa para el login. |
| D-04 | Eliminación con DELETE real. | Lo pide el CRUD del proyecto. |
| D-05 | Registro público con rol `recepcionista` forzado; el admin se asigna en el Explorador de datos de MongoDB Atlas. | Evita que cualquiera se registre como administrador. |
| D-06 | Roles como extra: solo el admin elimina. | Agrega autorización además de la autenticación. |
| D-07 | El registro no regresa token; el usuario inicia sesión después. | Separa el registro del login y mantiene un solo punto donde se firma el JWT. |
| D-08 | JWT con expiración de 1 hora, guardado en `localStorage`. | Es razonable para el alcance académico. |
| D-09 | `jwt.verify` en el middleware, nunca `jwt.decode`. | `verify` comprueba la firma y la expiración. |
| D-10 | `estado` y `diasRestantes` como virtuals de Mongoose. | Se calculan siempre con la fecha actual y no se guardan datos que caducan. |
| D-11 | La lógica de negocio vive en `services/` y no en `control/`. | Respeta la estructura del profesor y separa responsabilidades. |
| D-12 | Validaciones en el schema de Mongoose y un solo `manejoErrores.js`; el duplicado (11000) se identifica con `err.keyValue` para dar el mensaje del campo repetido, y el servicio lanza el "no encontrado" como un error con `status` 404; un JSON mal escrito en el cuerpo responde `400`. | Evita repetir código y da respuestas de error uniformes. |
| D-13 | Express 5. | Envía automáticamente al manejador de errores los errores de funciones `async`. |
| D-14 | La carpeta `imagenes/` se conserva (con `.gitkeep`) pero no se usa. | Se respeta la estructura; la foto del cliente quedó fuera del MVP. |
| D-15 | Backend y frontend en carpetas separadas (`backend/` y `frontend/`). | Cada uno tiene su `package.json` y se ejecuta por separado. |
| D-16 | Base de datos en MongoDB Atlas (clúster gratuito), con una sola base de datos `gym` compartida por el equipo. | Los 4 integrantes trabajan sobre los mismos datos sin instalar MongoDB en cada computadora. |
| D-17 | Ramas en Git: una por integrante → PR a `develop` (rama de pruebas) → PR de `develop` a `main` (protegida, requiere 1 aprobación). | Lo pidió el profesor: se prueba todo junto en `develop` antes de pasarlo a `main`. |

## 9. Riesgos

| # | Riesgo | Impacto | Mitigación |
|---|---|---|---|
| R-01 | `bcrypt` es un paquete nativo y puede fallar al instalarse en Windows. | Alto | Instalarlo desde el primer día; si falla, cambiar a `bcryptjs` 3.0.3, que tiene la misma API. |
| R-02 | Subir el `.env` al repositorio por error. | Alto | Agregar `.env` a `.gitignore` antes del primer commit y revisar con `git status`. |
| R-03 | Errores de CORS al conectar el frontend con el backend. | Medio | Configurar `cors` con `FRONTEND_URL` desde el inicio. |
| R-04 | Diferencias de zona horaria al calcular el vencimiento y el estado. | Medio | Comparar solo fechas (sin hora), mostrar las fechas en el frontend con `timeZone: 'UTC'` y probar el caso "vence hoy" (CL-15). |
| R-05 | Usar `jwt.decode` en lugar de `jwt.verify`. | Alto | Revisión de código del middleware y prueba con un token alterado (CL-07). |
| R-06 | Retraso en el backend que bloquee al frontend. | Medio | Definir primero el formato de los endpoints (sección 3) y probarlos con Postman antes de conectar. |
| R-07 | Versiones distintas de Node.js entre los integrantes. | Medio | Todos usan Node.js 26.14.0 y se instala con `npm ci` a partir de `package-lock.json`. |
| R-08 | No tener un usuario admin para probar el DELETE. | Bajo | Cambiar el rol de un usuario a `admin` en el Explorador de datos de MongoDB Atlas al iniciar las pruebas. |
| R-09 | El sprint de 15 días no alcanza. | Medio | Seguir el orden de `tasks.md`; los roles son extra y se pueden recortar. |
| R-10 | Atlas rechaza la conexión porque la IP de un integrante no está en **Network Access**. | Alto | Agregar la IP de cada integrante en Network Access (o `0.0.0.0/0` solo durante el desarrollo). |
| R-11 | Compartir el usuario y la contraseña de Atlas por un medio inseguro o subirlos al repositorio. | Alto | La cadena de conexión solo va en `.env`; se comparte por mensaje privado, nunca en el repositorio. |
| R-12 | Límites del clúster gratuito (512 MB de almacenamiento y 100 operaciones por segundo). | Bajo | Son suficientes para el MVP; no se guardan archivos en la base de datos. |
