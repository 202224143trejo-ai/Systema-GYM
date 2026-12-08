const express = require('express');
const authControl = require('../control/authControl');

// T-10: rutas de autenticación (se montan en app.js con el prefijo /api/auth)
const router = express.Router();

// POST /api/auth/register → crear cuenta (pública)
router.post('/register', authControl.registrar);

// POST /api/auth/login → iniciar sesión (pública)
router.post('/login', authControl.login);

module.exports = router;