const mongoose = require('mongoose');
const Cliente = require('../modelo/Cliente');

// Crea un error con código HTTP para que lo responda manejoErrores.js
const crearError = (mensaje, status) => {
  const error = new Error(mensaje);
  error.status = status;
  return error;
};

// Revisa que el id tenga formato de ObjectId (CL-12)
const validarId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw crearError('Id no válido', 400);
  }
};

// Días que dura cada plan (spec.md, RN-02)
const DIAS_POR_PLAN = {
  visita: 1,
  semanal: 7,
  mensual: 30,
  anual: 365,
};

// Campos que se pueden recibir del formulario.
// "fechaVencimiento" y "registradoPor" NO están: los pone el sistema.
const CAMPOS_PERMITIDOS = ['nombre', 'telefono', 'correo', 'plan', 'monto', 'fechaInicio'];

// T-14: calcula la fecha de vencimiento = fecha de inicio + días del plan
// Ejemplo: plan "mensual" con inicio 2026-12-01 → vence 2026-12-31
// Si el plan o la fecha no son válidos regresa undefined, y el modelo Cliente
// responde el error correcto ("Plan no válido", "La fecha de inicio es obligatoria", etc.)
const calcularVencimiento = (fechaInicio, plan) => {
  const dias = DIAS_POR_PLAN[plan];
  if (!dias || !fechaInicio) return undefined;

  const fecha = new Date(fechaInicio);
  if (isNaN(fecha.getTime())) return undefined;

  // Se suma en UTC para que la zona horaria no mueva el día (plan.md, riesgo R-04)
  fecha.setUTCDate(fecha.getUTCDate() + dias);
  return fecha;
};

// Revisa que el teléfono no lo tenga OTRO cliente (CL-09)
// idActual: al actualizar, se excluye al mismo cliente de la búsqueda
const revisarTelefono = async (telefono, idActual) => {
  if (typeof telefono !== 'string' || telefono.trim() === '') return;

  const filtro = { telefono: telefono.trim() };
  if (idActual) filtro._id = { $ne: idActual };

  const existe = await Cliente.findOne(filtro);
  if (existe) {
    throw crearError('El teléfono ya está registrado', 400);
  }
};

// T-14: crear un cliente nuevo
// datos: lo que llega en el cuerpo de la petición (req.body)
// usuarioId: el id del usuario del token (req.usuario.id)
// Si en el cuerpo vienen "fechaVencimiento" o "registradoPor", se ignoran
const crear = async (datos, usuarioId) => {
  const { nombre, telefono, correo, plan, monto, fechaInicio } = datos;

  // 1. Revisar que el teléfono no esté registrado (CL-09)
  await revisarTelefono(telefono);

  // 2. Guardar el cliente con el vencimiento calculado y el usuario del token
  const cliente = await Cliente.create({
    nombre,
    telefono,
    correo,
    plan,
    monto,
    fechaInicio,
    fechaVencimiento: calcularVencimiento(fechaInicio, plan),
    registradoPor: usuarioId,
  });

  return cliente;
};

// T-15: lista de todos los clientes (RF-07)
const listar = async () => {
  return Cliente.find();
};

// T-15: un cliente por su id, con el nombre y rol de quien lo registró (RF-08)
const obtenerPorId = async (id) => {
  validarId(id);

  const cliente = await Cliente.findById(id).populate('registradoPor', 'nombre rol');
  if (!cliente) {
    throw crearError('Cliente no encontrado', 404);
  }
  return cliente;
};

// T-15: actualizar un cliente (RF-09)
// Se usa findById → modificar → save() para que corran las validaciones del modelo
// Se ignoran "registradoPor" y "fechaVencimiento" si vienen en el cuerpo
const actualizar = async (id, datos) => {
  validarId(id);

  // 1. Buscar el cliente
  const cliente = await Cliente.findById(id);
  if (!cliente) {
    throw crearError('Cliente no encontrado', 404);
  }

  // 2. Si cambia el teléfono, revisar que no lo tenga otro cliente
  await revisarTelefono(datos.telefono, cliente._id);

  // 3. Copiar solo los campos permitidos que sí vienen en el cuerpo
  CAMPOS_PERMITIDOS.forEach((campo) => {
    if (datos[campo] !== undefined) {
      cliente[campo] = datos[campo];
    }
  });

  // 4. Si cambió el plan o la fecha de inicio, recalcular el vencimiento (RF-06)
  if (cliente.isModified('plan') || cliente.isModified('fechaInicio')) {
    cliente.fechaVencimiento = calcularVencimiento(cliente.fechaInicio, cliente.plan);
  }

  // 5. Guardar (aquí corren las validaciones: plan, monto, teléfono, etc.)
  await cliente.save();
  return cliente;
};

// T-15: eliminar un cliente (RF-10)
const eliminar = async (id) => {
  validarId(id);

  const cliente = await Cliente.findByIdAndDelete(id);
  if (!cliente) {
    throw crearError('Cliente no encontrado', 404);
  }
  return cliente;
};

module.exports = { calcularVencimiento, crear, listar, obtenerPorId, actualizar, eliminar };