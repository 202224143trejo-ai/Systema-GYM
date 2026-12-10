# AGENT.md — Sistema de Gym (MVP)

Guía para cualquier agente de IA (y para cualquier integrante nuevo) que trabaje en este repositorio. Antes de escribir código, el agente lee este archivo y `CONSTITUTION.md`, y después `spec.md`, `plan.md` y `tasks.md`, en ese orden.

## 1. Contexto del proyecto

- **Qué es:** sistema web para que la recepción de un gimnasio pequeño registre clientes, calcule el vencimiento de su membresía y sepa si está **VIGENTE** o **VENCIDA**.
- **Usuarios:** `recepcionista` (crea, consulta y edita clientes) y `admin` (además elimina).
- **Equipo:** Javier (líder), Emilio, Gael y Fernando.
- **Gestión:** Scrum con sprints diarios en Jira (proyecto *EquipoTESCHA*), del 2 al 16 de diciembre de 2026.
- **Repositorio:** `https://github.com/202224143trejo-ai/Systema-GYM`

## 2. Fuente de verdad

| Documento | Qué responde | Cuándo se consulta |
|---|---|---|
| `spec.md` | **Qué** debe hacer el sistema: HU, RF, RNF, reglas de negocio, casos límite y criterios de aceptación. | Antes de programar y al probar. |
| `plan.md` | **Cómo** se construye: arquitectura, carpetas, endpoints, modelos, flujo JWT, versiones y decisiones. | Al crear archivos, rutas o modelos. |
| `tasks.md` | **Quién** hace **qué** y **en qué orden**, con su condición de terminación. | Al iniciar cada tarea. |
| `CONSTITUTION.md` | Las reglas que no se negocian. | Siempre. |

Si el código y los documentos no coinciden, **se detiene el trabajo y se avisa al líder**. No se inventan campos, endpoints, mensajes ni versiones que no estén en `plan.md`.

## 3. Tecnologías y versiones (exactas)

| Parte | Tecnologías |
|---|---|
| Backend | Node.js 26.14.0, Express 5.3.0, Mongoose 9.13.1, jsonwebtoken 9.0.3, bcrypt 6.0.0, dotenv 18.0.10, cors 2.8.6, nodemon 3.1.14 (CommonJS) |
| Base de datos | MongoDB Atlas, clúster gratuito `gym-cluster`, base `gym` (colecciones `usuarios` y `clientes`) |
| Frontend | React 19.3.1, Vite 8.4.0, React Router DOM 7.18.7, Axios 1.21.1 |
| Pruebas | Postman / Newman con `backend/postman/gym-api.postman_collection.json` |

No se instalan paquetes nuevos ni se cambian versiones sin actualizar primero `plan.md` y avisar al equipo.

## 4. Estructura y responsabilidad de cada capa

```
backend/
  rutas/       → URL, método y middleware de cada endpoint
  middleware/  → verificarToken.js, esAdmin.js, manejoErrores.js
  control/     → recibe la petición, llama al servicio y responde
  services/    → lógica de negocio (hash, JWT, cálculo de vencimiento)
  modelo/      → Usuario.js y Cliente.js (validaciones y virtuals)
frontend/src/
  api/api.js            → Axios con VITE_API_URL, token Bearer e interceptor de 401
  context/AuthContext   → token y usuario en localStorage; login y logout
  components/           → RutaProtegida, Navbar, Mensaje, BotonEliminar
  pages/                → Login, Registro, ClientesLista, ClienteForm, ClienteDetalle
```

Reglas de capas:
- La lógica de negocio va en `services/`, **nunca** en `control/` ni en `rutas/`.
- Los errores se lanzan con `status` desde el servicio y los responde **solo** `manejoErrores.js`, siempre con el formato `{ "mensaje": "..." }`.
- `manejoErrores` se registra al final de `app.js`, después de las rutas.
- Solo existen dos modelos: **Usuario** y **Cliente**. No se crean más.

## 5. Comandos

| Acción | Comando |
|---|---|
| Instalar dependencias | `npm ci` (dentro de `backend` y de `frontend`) |
| Levantar backend | `cd backend` → `npm run dev` (puerto 4000) |
| Levantar frontend | `cd frontend` → `npm run dev` (http://localhost:5173) |
| Probar la API completa | `npx newman run backend\postman\gym-api.postman_collection.json` con las variables `adminCorreo`, `adminPassword` y `jwtSecret` |
| Revisar el frontend | `npm run build` y `npm run lint` dentro de `frontend` |

## 6. Reglas que el agente debe cumplir

1. **Una tarea a la vez.** Solo se trabaja la tarea `T-xx` asignada en `tasks.md`; no se adelantan tareas de otro integrante.
2. **Mensajes exactos.** Los textos de error son los de `spec.md` (por ejemplo "Credenciales incorrectas", "Token expirado", "No tienes permiso para esta acción"). No se reescriben.
3. **Seguridad.** Se usa `jwt.verify` (nunca `jwt.decode`), las contraseñas se guardan con `bcrypt.hash` de 10 rondas y el rol al registrarse siempre es `recepcionista`.
4. **Secretos.** El agente nunca muestra, pide ni sube la contraseña de MongoDB ni el `JWT_SECRET`. El `.env` no se sube; solo `.env.example` sin valores.
5. **El agente no hace commit, push ni merge.** Propone los archivos completos, el integrante los revisa, prueba y sube a su propia rama.
6. **Archivos completos.** Cuando se cambia un archivo se entrega completo, con su ruta exacta, y un comando para verificarlo (`Select-String` o `findstr /n /c:"frase"`).
7. **Saltos de línea.** El repositorio se trabaja en Windows: los archivos van en UTF-8 con CRLF.
8. **Fechas.** Se calculan y se muestran en UTC (`setUTCDate`, `timeZone: 'UTC'`) para que la zona horaria no mueva el día.

## 7. Flujo de Git

```
rama personal (Javier, Emilio, Gael, Fernando)
        │  git merge origin/develop antes de empezar
        ▼
Pull Request → develop   (rama de pruebas; la revisa y fusiona el líder)
        ▼
Pull Request → main      (protegida; requiere 1 aprobación de otro integrante)
```

- Un commit por tarea, con el formato `T-xx: descripción corta`.
- Nadie sube directo a `develop` ni a `main`.
- La rama `develop` no se borra.
- En Jira, cada tarea terminada lleva el enlace web a su Pull Request.

## 8. Definición de terminado

Una tarea está terminada cuando:
- Cumple la **condición verificable** de su fila en `tasks.md`.
- Se probó (Postman, Newman, curl o navegador) y los resultados coinciden con `spec.md`.
- `git status` no muestra `.env` ni `node_modules`.
- Su Pull Request está fusionado en `develop` y la tarea está en **Listo** en Jira con el enlace al PR.
