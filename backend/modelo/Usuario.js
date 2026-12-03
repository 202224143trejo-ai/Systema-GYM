const mongoose = require('mongoose');

// Modelo Usuario (colección "usuarios")
// Campos y validaciones según plan.md, sección 5
const usuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
    },
    correo: {
      type: String,
      required: [true, 'El correo es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'El correo no tiene un formato válido'],
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
      select: false, // no se regresa en las consultas a menos que se pida con .select('+password')
    },
    rol: {
      type: String,
      enum: {
        values: ['admin', 'recepcionista'],
        message: 'El rol no es válido',
      },
      default: 'recepcionista',
    },
  },
  {
    timestamps: true, // crea createdAt y updatedAt
    collection: 'usuarios',
  }
);

module.exports = mongoose.model('Usuario', usuarioSchema);