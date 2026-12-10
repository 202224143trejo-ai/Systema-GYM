# CONSTITUTION.md — Sistema de Gym (MVP)

Principios que el equipo (Javier, Emilio, Gael y Fernando) acordó y que están por encima de cualquier tarea, preferencia personal o sugerencia de una herramienta de IA. Si una decisión contradice este documento, la decisión se descarta o primero se cambia este documento.

## Artículo 1. La especificación manda

1. Nada se programa si no está en `spec.md`. Lo que no está en el alcance del MVP (pagos, fotos, asistencias, estadísticas, recuperación de contraseña) **no se agrega**.
2. `plan.md` define cómo se construye y `tasks.md` define el orden. Si al programar se descubre que algo de los documentos está mal, primero se corrige el documento y después el código.
3. Al cerrar el proyecto, los documentos deben describir exactamente lo que se construyó (tarea T-33).

## Artículo 2. Seguridad primero

1. Las contraseñas solo se guardan como hash bcrypt y nunca se regresan en una respuesta.
2. Todo endpoint de clientes exige un JWT válido verificado con `jwt.verify`; el token expira en 1 hora.
3. Nadie puede registrarse como administrador: el rol `admin` solo se asigna a mano en MongoDB Atlas.
4. Solo el administrador elimina clientes.
5. Los secretos (`MONGO_URI`, `JWT_SECRET`) viven únicamente en `.env`, se comparten por mensaje privado y jamás se suben al repositorio, a Jira ni a capturas de pantalla.
6. Los errores del servidor nunca muestran detalles internos: responden `500` "Error del servidor".

## Artículo 3. Simplicidad

1. Solo existen dos modelos: **Usuario** y **Cliente**. La membresía vive dentro del Cliente.
2. Se respeta la estructura de carpetas del profesor aunque alguna carpeta no se use.
3. Se prefiere la solución más sencilla que cumpla el requisito: datos calculados como virtuals, un solo manejador de errores, un solo punto donde se firma el JWT.

## Artículo 4. Calidad verificable

1. Cada tarea tiene una condición de terminación que se puede comprobar; "ya funciona en mi computadora" no es una condición.
2. Los casos límite de `spec.md` (CL-01 a CL-17) se prueban, no se suponen.
3. Antes de pasar `develop` a `main` se prueba la integración completa (colección de Postman con Newman y pruebas en el navegador).
4. Un error encontrado en pruebas se corrige antes de la entrega.

## Artículo 5. Control de versiones

1. Cada integrante trabaja solo en su rama y sube un commit por tarea.
2. Todo cambio llega a `develop` por Pull Request; el líder lo revisa, lo prueba y lo fusiona. Nadie sube directo a `develop`.
3. `main` es la rama estable y protegida: solo recibe Pull Requests desde `develop` con al menos una aprobación.
4. Los conflictos los resuelve quien los provocó, en su rama, antes de fusionar.

## Artículo 6. Organización con Scrum y Jira

1. El trabajo se organiza en sprints diarios; cada tarea de `tasks.md` es una tarea en Jira con responsable.
2. El líder inicia y cierra los sprints; cada integrante mueve sus propias tareas.
3. Una tarea solo pasa a **Listo** cuando su Pull Request está fusionado y tiene el enlace en Jira.
4. Si el equipo se atrasa, se replanifica respetando las dependencias de `tasks.md`; no se saltan tareas.

## Artículo 7. Uso responsable de la inteligencia artificial

1. La IA es una herramienta de apoyo: explica, propone código y revisa, pero **la persona responsable de la tarea decide, prueba y sube**.
2. Todo código propuesto por la IA se lee, se entiende y se prueba antes de hacer commit.
3. La IA trabaja con las reglas de `AGENT.md` y nunca recibe secretos.
4. Lo que se entrega es responsabilidad del equipo, no de la herramienta.

## Artículo 8. Comunicación

1. Los mensajes del sistema al usuario son claros y en español.
2. Los comentarios del código indican la tarea (`T-xx`) y el requisito que cumplen.
3. Cualquier bloqueo se avisa al líder el mismo día.

## Cambios a esta constitución

Este documento solo se modifica por acuerdo del equipo, mediante un Pull Request revisado por al menos otro integrante.
