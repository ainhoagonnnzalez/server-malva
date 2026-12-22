// db/index.js
// Conecta con MongoDB usando la URL del archivo .env
const mongoose = require("mongoose");

async function conectarDB() {
  try {
    const conexion = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`Conectado a MongoDB: ${conexion.connection.name}`);
  } catch (error) {
    console.error("Error al conectar con MongoDB:", error.message);
    process.exit(1); // Sin base de datos no tiene sentido arrancar
  }
}

module.exports = conectarDB;