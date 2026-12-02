# spec.md — Sistema de Gym (MVP)

## 1. Problema

En un gimnasio pequeño, el control de clientes y membresías se lleva en libreta o en hojas de cálculo. Por eso:

- En recepción no se sabe rápido si la membresía de un cliente está vigente o vencida.
- Las fechas de vencimiento se calculan a mano y hay errores.
- Cualquier persona puede ver o modificar la información, porque no hay control de acceso.

Se necesita un sistema web sencillo que registre a los clientes con su membresía, calcule automáticamente la fecha de vencimiento y solo permita usarlo al personal autenticado.

## 2. Usuarios

| Usuario | Descripción | Qué puede hacer |
|---|---|---|
| **Recepcionista** | Personal que atiende a los clientes en la entrada del gym. | Registrarse, iniciar y cerrar sesión, crear, consultar y editar clientes. |
| **Administrador** | Encargado o dueño del gym. | Todo lo del recepcionista, y además eliminar clientes. |

> El cliente del gym no usa el sistema. Solo se guardan sus datos.

## 3. Alcance del MVP

**Incluye:**

- Registro de usuarios del sistema (rol `recepcionista` por defecto).
- Inicio de sesión con JWT firmado y con expiración.
- Cierre de sesión.
- Protección de los endpoints de clientes con un middleware que verifica el token.
- CRUD completo de clientes: crear, consultar (lista y detalle), actualizar y eliminar (DELETE real).
- Cálculo automático de la fecha de vencimiento según el plan.
- Estado de la membresía: **VIGENTE** o **VENCIDA**, con los días restantes.
- Relación entre Cliente y Usuario (quién registró al cliente).
- Roles como extra: solo el administrador puede eliminar clientes.
- Manejo de errores y validaciones en el backend y en el frontend.

**No incluye:**

- Historial de pagos (cada cliente guarda solo su membresía actual).
- Foto del cliente.
- Asistencias, clases, instructores, rutinas o punto de venta.
- Panel de estadísticas.
- Recuperación de contraseña.
- Pantalla para administrar usuarios o cambiar roles (el primer administrador se asigna a mano en la base de datos).

## 4. Historias de usuario

| ID | Historia | RF relacionados |
|---|---|---|
| **HU-01** | Como **recepcionista**, quiero **crear mi cuenta** con nombre, correo y contraseña, para **poder acceder al sistema**. | RF-01 |
| **HU-02** | Como **usuario del sistema**, quiero **iniciar sesión** con mi correo y contraseña, para **usar las funciones protegidas**. | RF-02, RF-04 |
| **HU-03** | Como **usuario del sistema**, quiero **cerrar sesión**, para que **nadie más use mi cuenta en la computadora de recepción**. | RF-03 |
| **HU-04** | Como **recepcionista**, quiero **registrar un cliente con su plan**, para que **el sistema calcule cuándo vence su membresía**. | RF-05, RF-06 |
| **HU-05** | Como **recepcionista**, quiero **ver la lista de clientes con el estado de su membresía**, para **saber rápido quién puede entrar**. | RF-07, RF-11 |
| **HU-06** | Como **recepcionista**, quiero **ver el detalle de un cliente**, para **revisar sus datos, su membresía y quién lo registró**. | RF-08, RF-11 |
| **HU-07** | Como **recepcionista**, quiero **editar los datos o renovar el plan de un cliente**, para **mantener su información y su vencimiento actualizados**. | RF-09, RF-06 |
| **HU-08** | Como **administrador**, quiero **eliminar un cliente**, para **quitar registros que ya no se necesitan**. | RF-10 |
| **HU-09** | Como **usuario del sistema**, quiero **ver mensajes claros cuando algo falla**, para **saber qué corregir**. | RF-12 |

## 5. Requisitos funcionales

| ID | Requisito |
|---|---|
| **RF-01** | El sistema debe permitir registrar un usuario con nombre, correo y contraseña. La contraseña se guarda con hash (bcrypt) y el rol se asigna como `recepcionista` por defecto. |
| **RF-02** | El sistema debe permitir iniciar sesión con correo y contraseña. El backend valida las credenciales y regresa un JWT firmado con expiración, junto con los datos del usuario (sin la contraseña). |
| **RF-03** | El sistema debe permitir cerrar sesión, eliminando el token guardado en el frontend y regresando a la pantalla de login. |
| **RF-04** | El backend debe proteger los endpoints de clientes con un middleware que **verifique** la firma y la expiración del JWT (`jwt.verify`). Sin token válido, responde `401`. |
| **RF-05** | El sistema debe permitir registrar un cliente con nombre, teléfono, correo (opcional), plan, monto y fecha de inicio. El campo `registradoPor` se toma del usuario del token. |
| **RF-06** | El sistema debe calcular automáticamente la fecha de vencimiento a partir de la fecha de inicio y el plan elegido. |
| **RF-07** | El sistema debe mostrar la lista de clientes con nombre, teléfono, plan, fecha de vencimiento y estado de la membresía. |
| **RF-08** | El sistema debe mostrar el detalle de un cliente, incluyendo el nombre del usuario que lo registró. |
| **RF-09** | El sistema debe permitir actualizar los datos de un cliente. Si cambia el plan o la fecha de inicio, la fecha de vencimiento se recalcula. |
| **RF-10** | El sistema debe permitir eliminar un cliente de forma permanente (DELETE real), previa confirmación en pantalla. Solo el administrador puede hacerlo. |
| **RF-11** | El sistema debe mostrar el estado de la membresía como **VIGENTE** o **VENCIDA** y los días restantes. |
| **RF-12** | El frontend debe mostrar los mensajes de error que regresa la API y, si recibe `401`, cerrar la sesión y redirigir al login. |

## 6. Requisitos no funcionales

| ID | Requisito |
|---|---|
| **RNF-01** | **Seguridad:** las contraseñas se guardan con hash bcrypt; nunca en texto plano ni se regresan en las respuestas. |
| **RNF-02** | **Seguridad:** el secreto del JWT, la cadena de conexión de MongoDB y el puerto se guardan en variables de entorno (`.env`), y el `.env` se incluye en `.gitignore`. |
| **RNF-03** | **Seguridad:** el JWT se firma con expiración de 1 hora y se envía en el header `Authorization: Bearer <token>`. |
| **RNF-04** | **Seguridad:** el backend solo acepta peticiones (CORS) del origen del frontend. |
| **RNF-05** | **Interoperabilidad:** la API responde en formato JSON con códigos HTTP correctos (`200`, `201`, `400`, `401`, `403`, `404`, `500`). |
| **RNF-06** | **Usabilidad:** las pantallas muestran mensajes claros de éxito y de error, y piden confirmación antes de eliminar. |
| **RNF-07** | **Rendimiento:** las operaciones del CRUD responden en menos de 2 segundos en condiciones normales. |
| **RNF-08** | **Mantenibilidad:** el backend sigue la estructura de carpetas definida para el proyecto. |
| **RNF-09** | **Compatibilidad:** el frontend funciona en las versiones actuales de Google Chrome y Microsoft Edge. |

## 7. Reglas de negocio

| ID | Regla |
|---|---|
| **RN-01** | Duración de los planes: `visita` = 1 día, `semanal` = 7 días, `mensual` = 30 días, `anual` = 365 días. |
| **RN-02** | La fecha de vencimiento = fecha de inicio + días del plan. No se captura a mano. |
| **RN-03** | La membresía está **VIGENTE** si la fecha de vencimiento es igual o posterior a hoy; si es anterior, está **VENCIDA**. |
| **RN-04** | No puede haber dos clientes con el mismo teléfono ni dos usuarios con el mismo correo. |
| **RN-05** | Todo usuario nuevo se registra como `recepcionista`. El rol enviado desde el formulario se ignora. El cambio a `admin` se hace directamente en la base de datos. |
| **RN-06** | Solo un usuario con rol `admin` puede eliminar clientes. |
| **RN-07** | La eliminación de un cliente es permanente. |
| **RN-08** | El campo `registradoPor` se toma del usuario autenticado (token), no de los datos del formulario. |
| **RN-09** | El monto debe ser mayor a 0. |
| **RN-10** | Para renovar una membresía se edita el cliente con el nuevo plan y la nueva fecha de inicio. |

## 8. Restricciones

- Backend obligatorio: Node.js + Express + MongoDB con Mongoose.
- Base de datos: MongoDB Atlas (clúster gratuito).
- Frontend obligatorio: React creado con Vite.
- Exactamente dos schemas/modelos: **Usuario** y **Cliente**.
- Autenticación con JWT firmado y verificado en el servidor.
- Hash de contraseñas con bcrypt.
- El backend debe respetar la estructura de carpetas indicada por el profesor.
- El JWT se guarda en `localStorage`, aceptable para el alcance académico.
- Tiempo de desarrollo: un sprint de 15 días.

## 9. Casos límite

| # | Caso | Comportamiento esperado |
|---|---|---|
| CL-01 | Registro con un correo que ya existe. | `400` — "El correo ya está registrado". |
| CL-02 | Registro o formulario de cliente con campos obligatorios vacíos. | `400` — mensaje indicando el campo faltante. |
| CL-03 | Contraseña de menos de 6 caracteres, o correo o teléfono con formato inválido (el teléfono debe tener 10 dígitos). | `400` — mensaje indicando el campo con formato inválido. |
| CL-04 | El formulario de registro intenta enviar `rol: "admin"`. | Se ignora; el usuario se crea como `recepcionista`. |
| CL-05 | Login con correo inexistente o contraseña incorrecta. | `401` — "Credenciales incorrectas" (sin decir cuál de los dos falló). |
| CL-06 | Petición a un endpoint protegido sin header `Authorization`. | `401` — "Token no proporcionado". |
| CL-07 | Token con la firma alterada. | `401` — "Token inválido". |
| CL-08 | Token expirado. | `401` — "Token expirado"; el frontend cierra la sesión y redirige al login. |
| CL-09 | Registrar o editar un cliente con un teléfono que ya existe. | `400` — "El teléfono ya está registrado". |
| CL-10 | Plan que no es `visita`, `semanal`, `mensual` ni `anual`. | `400` — "Plan no válido". |
| CL-11 | Monto igual a 0 o negativo. | `400` — "El monto debe ser mayor a 0". |
| CL-12 | Id con formato inválido (no es ObjectId). | `400` — "Id no válido". |
| CL-13 | Id válido pero el cliente no existe (o ya fue eliminado). | `404` — "Cliente no encontrado". |
| CL-14 | Un recepcionista intenta eliminar un cliente. | `403` — "No tienes permiso para esta acción". |
| CL-15 | La fecha de vencimiento es hoy. | Se muestra como **VIGENTE** con 0 días restantes. |
| CL-16 | El usuario que registró al cliente ya no existe en la base de datos. | En el detalle se muestra "Registrado por: No disponible". |
| CL-17 | MongoDB no está disponible. | `500` — "Error del servidor", sin mostrar detalles internos. |

## 10. Criterios de aceptación

**HU-01 — Crear cuenta**
- Dado que lleno nombre, correo y contraseña válidos, cuando envío el registro, entonces se crea el usuario con rol `recepcionista` y su contraseña se guarda con hash.
- Dado que uso un correo ya registrado, cuando envío el registro, entonces veo el mensaje "El correo ya está registrado".

**HU-02 — Iniciar sesión**
- Dado que mis credenciales son correctas, cuando inicio sesión, entonces recibo un JWT con expiración y entro a la lista de clientes.
- Dado que mis credenciales son incorrectas, cuando inicio sesión, entonces veo "Credenciales incorrectas" y no recibo token.
- Dado que no he iniciado sesión, cuando intento entrar a la lista de clientes, entonces se me redirige al login.

**HU-03 — Cerrar sesión**
- Dado que tengo una sesión activa, cuando cierro sesión, entonces el token se elimina y regreso al login.
- Dado que cerré sesión, cuando intento volver a la lista de clientes, entonces se me redirige al login.

**HU-04 — Registrar cliente**
- Dado que lleno los datos válidos del cliente, cuando lo guardo, entonces se crea con la fecha de vencimiento calculada según el plan y con `registradoPor` igual a mi usuario.
- Dado que elijo plan `mensual` con fecha de inicio 1 de diciembre, cuando guardo, entonces la fecha de vencimiento es 31 de diciembre.
- Dado que uso un teléfono ya registrado, cuando guardo, entonces veo "El teléfono ya está registrado".

**HU-05 — Ver lista de clientes**
- Dado que tengo sesión activa, cuando entro a la lista, entonces veo a todos los clientes con su plan, su fecha de vencimiento y su estado VIGENTE o VENCIDA.

**HU-06 — Ver detalle de cliente**
- Dado que selecciono un cliente, cuando abro su detalle, entonces veo todos sus datos, su estado, sus días restantes y el nombre del usuario que lo registró.
- Dado que el cliente no existe, cuando abro su detalle, entonces veo "Cliente no encontrado".

**HU-07 — Editar o renovar cliente**
- Dado que modifico los datos de un cliente, cuando guardo, entonces los cambios se reflejan en la lista y en el detalle.
- Dado que cambio el plan o la fecha de inicio, cuando guardo, entonces la fecha de vencimiento se recalcula.

**HU-08 — Eliminar cliente**
- Dado que soy administrador, cuando elimino un cliente y confirmo, entonces el cliente se borra de la base de datos y desaparece de la lista.
- Dado que soy recepcionista, cuando intento eliminar un cliente, entonces veo "No tienes permiso para esta acción" y el cliente no se borra.

**HU-09 — Mensajes de error**
- Dado que la API responde con error, cuando ocurre, entonces el frontend muestra el mensaje que regresó la API.
- Dado que mi token expiró, cuando hago una petición, entonces se cierra mi sesión y se me redirige al login.
