// Carga las variables del .env antes que todo lo demás
require('dotenv').config();

const app = require('./app');
const conectarDB = require('./config/db');

const PORT = process.env.PORT || 4000;

const iniciarServidor = async () => {
  await conectarDB(); // Si falla, db.js muestra el error y termina el proceso
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
  });
};

iniciarServidor();