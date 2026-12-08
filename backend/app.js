const express = require('express');
const cors = require('cors');
const manejoErrores = require('./middleware/manejoErrores');
const authRutas = require('./rutas/authRutas');

const app = express();

// Solo acepta peticiones del frontend (RNF-04)
app.use(cors({ origin: process.env.FRONTEND_URL }));

// Permite leer el cuerpo de las peticiones en formato JSON
app.use(express.json());

// Aquí se montan las rutas (siempre ANTES de manejoErrores):
// T-10: /api/auth
app.use('/api/auth', authRutas);
// T-16: /api/clientes

// Manejo de errores: siempre al final (T-17)
app.use(manejoErrores);

module.exports = app;