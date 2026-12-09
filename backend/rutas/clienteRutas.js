const express = require('express');
const clienteControl = require('../control/clienteControl');
const verificarToken = require('../middleware/verificarToken');
const esAdmin = require('../middleware/esAdmin');

// T-16: rutas de clientes (se montan en app.js con el prefijo /api/clientes)
const router = express.Router();

// Todas las rutas de clientes necesitan token (RF-04)
router.use(verificarToken);

// GET /api/clientes → lista de clientes
router.get('/', clienteControl.listar);

// GET /api/clientes/:id → detalle de un cliente
router.get('/:id', clienteControl.obtenerPorId);

// POST /api/clientes → crear cliente
router.post('/', clienteControl.crear);

// PUT /api/clientes/:id → actualizar cliente
router.put('/:id', clienteControl.actualizar);

// DELETE /api/clientes/:id → eliminar cliente (token + admin)
router.delete('/:id', esAdmin, clienteControl.eliminar);

module.exports = router;