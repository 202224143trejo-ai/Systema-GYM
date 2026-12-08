const clienteService = require('../services/clienteService');

// T-16: controlador de clientes
// Recibe la petición, llama al servicio y responde con el código HTTP correcto.
// Si el servicio lanza un error, Express 5 lo manda solo a manejoErrores.js.

// GET /api/clientes → lista de clientes (RF-07)
const listar = async (req, res) => {
  const clientes = await clienteService.listar();
  res.status(200).json(clientes);
};

// GET /api/clientes/:id → un cliente con quién lo registró (RF-08)
const obtenerPorId = async (req, res) => {
  const cliente = await clienteService.obtenerPorId(req.params.id);
  res.status(200).json(cliente);
};

// POST /api/clientes → crear cliente (RF-05, RF-06)
// registradoPor se toma del usuario del token (req.usuario.id), no del cuerpo
const crear = async (req, res) => {
  const cliente = await clienteService.crear(req.body || {}, req.usuario.id);
  res.status(201).json({
    mensaje: 'Cliente registrado correctamente',
    cliente,
  });
};

// PUT /api/clientes/:id → actualizar cliente (RF-09, RF-06)
const actualizar = async (req, res) => {
  const cliente = await clienteService.actualizar(req.params.id, req.body || {});
  res.status(200).json({
    mensaje: 'Cliente actualizado correctamente',
    cliente,
  });
};

// DELETE /api/clientes/:id → eliminar cliente, solo admin (RF-10)
const eliminar = async (req, res) => {
  await clienteService.eliminar(req.params.id);
  res.status(200).json({ mensaje: 'Cliente eliminado' });
};

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar };