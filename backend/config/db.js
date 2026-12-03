const mongoose = require('mongoose');

// Conecta a MongoDB Atlas usando la cadena del .env
const conectarDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB conectado');
  } catch (error) {
    console.error('Error al conectar a MongoDB:', error.message);
    process.exit(1); // Sin base de datos el servidor no puede funcionar
  }
};

module.exports = conectarDB;