# Systema GYM — MVP

Sistema web para controlar los clientes de un gimnasio y saber si su membresía está **VIGENTE** o **VENCIDA**.
Login con JWT y CRUD de clientes.

## Equipo
| Integrante | Rol |
|---|---|
| Javier | Líder |
| Emilio | Desarrollador |
| Gael | Desarrollador |
| Fernando | Desarrollador |

## Tecnologías
- **Backend:** Node.js 26.14.0, Express 5.3.0, Mongoose 9.13.1, MongoDB Atlas, jsonwebtoken 9.0.3, bcrypt 6.0.0
- **Frontend:** React 19.3.1, Vite 8.4.0, React Router DOM 7.18.7, Axios 1.21.1

## Estructura
```
Systema-GYM/
├── backend/          # API (estructura del profesor)
│   └── docs/         # spec.md, plan.md, tasks.md (SDD)
└── frontend/         # React + Vite
```

## Cómo ejecutar

### Backend
```
cd backend
npm install
copy .env.example .env     # y llenar los valores
npm run dev
```

### Frontend
```
cd frontend
npm install
npm run dev
```

## Cómo trabajamos con Git
1. Cada integrante trabaja en **su rama** (`Javier`, `Emilio`, `Gael`, `Fernando`). Nadie sube directo a `main`.
2. Antes de empezar una tarea, actualiza tu rama con `main`:
   ```
   git checkout TuRama
   git pull origin main
   ```
3. Haz **commits pequeños** con la clave de Jira:
   ```
   git commit -m "A20045-16 feat: crear modelo Usuario"
   ```
   Tipos: `feat` (nuevo), `fix` (corrección), `docs` (documentación), `chore` (configuración).
4. Al terminar una tarea, sube tu rama y abre un **Pull Request** hacia `main`, con la clave de Jira en el título.
5. Otro integrante revisa y aprueba, y se hace **merge**.
6. **Después del merge se prueba** en `main` (`git pull` y `npm run dev`).
7. **Nunca** se suben `.env`, contraseñas ni tokens. Se usa `backend/.env.example` sin valores secretos.
