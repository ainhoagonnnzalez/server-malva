// seeds/clases.seed.js
// Borra las clases y mete un horario de ejemplo.
// Se ejecuta con: npm run seed
require("dotenv").config();
const mongoose = require("mongoose");
const Clase = require("../models/Clase.model");
const Usuaria = require("../models/Usuaria.model");
const Reserva = require("../models/Reserva.model");

const clases = [
  { nombre: "Reformer Esencial", tipo: "Reformer", nivel: "Inicial", dia: "lunes", hora: "09:00", instructora: "Laia", plazasTotales: 8, plazasOcupadas: 5,
    descripcion: "Aprende la base del reformer: respiración, control y alineación." },
  { nombre: "Mat Core", tipo: "Mat", nivel: "Todos", dia: "lunes", hora: "19:00", instructora: "Marta", plazasTotales: 12, plazasOcupadas: 12,
    descripcion: "Trabajo en esterilla centrado en abdomen profundo y espalda." },
  { nombre: "Reformer Flow", tipo: "Reformer", nivel: "Intermedio", dia: "martes", hora: "10:00", instructora: "Laia", plazasTotales: 8, plazasOcupadas: 3,
    descripcion: "Secuencias fluidas que encadenan fuerza y movilidad." },
  { nombre: "Barre Sculpt", tipo: "Barre", nivel: "Todos", dia: "martes", hora: "18:30", instructora: "Noa", plazasTotales: 10, plazasOcupadas: 7,
    descripcion: "Pilates y barra de ballet para tonificar piernas y glúteos." },
  { nombre: "Prenatal", tipo: "Prenatal", nivel: "Todos", dia: "miércoles", hora: "11:00", instructora: "Marta", plazasTotales: 6, plazasOcupadas: 2,
    descripcion: "Clase suave y segura para cada trimestre del embarazo." },
  { nombre: "Reformer Intenso", tipo: "Reformer", nivel: "Avanzado", dia: "miércoles", hora: "20:00", instructora: "Noa", plazasTotales: 8, plazasOcupadas: 7,
    descripcion: "Ritmo alto y más resistencia para quien ya domina la máquina." },
  { nombre: "Mat Movilidad", tipo: "Mat", nivel: "Inicial", dia: "jueves", hora: "09:30", instructora: "Laia", plazasTotales: 12, plazasOcupadas: 4,
    descripcion: "Estiramientos activos y movilidad de columna y caderas." },
  { nombre: "Reformer Esencial", tipo: "Reformer", nivel: "Inicial", dia: "jueves", hora: "19:00", instructora: "Marta", plazasTotales: 8, plazasOcupadas: 6,
    descripcion: "Aprende la base del reformer: respiración, control y alineación." },
  { nombre: "Barre Sculpt", tipo: "Barre", nivel: "Todos", dia: "viernes", hora: "18:00", instructora: "Noa", plazasTotales: 10, plazasOcupadas: 9,
    descripcion: "Pilates y barra de ballet para tonificar piernas y glúteos." },
  { nombre: "Reformer Flow", tipo: "Reformer", nivel: "Intermedio", dia: "sábado", hora: "10:30", instructora: "Laia", plazasTotales: 8, plazasOcupadas: 1,
    descripcion: "Secuencias fluidas que encadenan fuerza y movilidad." },
];

async function sembrar() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    // Las clases nuevas tienen otros ids: las reservas antiguas ya no sirven
    await Reserva.deleteMany({});
    await Clase.deleteMany({});
    const creadas = await Clase.insertMany(clases);
    console.log(`${creadas.length} clases creadas`);

    // Crea los índices (email único, una reserva por clase y usuaria).
    // La API no los crea en cada petición para ir más rápido.
    await Usuaria.syncIndexes();
    await Reserva.syncIndexes();
    console.log("Índices listos");
  } catch (error) {
    console.error("Error al crear las clases:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

sembrar();