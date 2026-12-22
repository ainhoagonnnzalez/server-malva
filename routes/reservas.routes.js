// routes/reservas.routes.js
// Las reservas de la usuaria que ha iniciado sesión. Todas empiezan por /api/reservas
const router = require("express").Router();
const { necesitaSesion } = require("../middleware/auth");
const { horasHastaClase } = require("../utils/horario");

const HORAS_MINIMAS_CANCELAR = 12;

// Todas estas rutas necesitan sesión
router.use(necesitaSesion);

// GET /api/reservas  → mis reservas, con los datos de cada clase
router.get("/", async (req, res, next) => {
  try {
    const reservas = await req.Reserva.find({ usuaria: req.usuaria._id }).populate({
      path: "clase",
      model: req.Clase, // el modelo de esta conexión (ver db/index.js)
    });
    // Si alguna clase se ha borrado, quitamos esa reserva de la lista
    res.json(reservas.filter((reserva) => reserva.clase));
  } catch (error) {
    next(error);
  }
});

// DELETE /api/reservas/:id  → cancelar (hasta 12 horas antes de la clase)
router.delete("/:id", async (req, res, next) => {
  try {
    const reserva = await req.Reserva.findOne({ _id: req.params.id, usuaria: req.usuaria._id });
    if (!reserva) return res.status(404).json({ mensaje: "Reserva no encontrada" });

    const clase = await req.Clase.findById(reserva.clase);
    if (clase && horasHastaClase(clase.dia, clase.hora) < HORAS_MINIMAS_CANCELAR) {
      return res.status(409).json({
        mensaje: `Solo se puede cancelar hasta ${HORAS_MINIMAS_CANCELAR} horas antes. Llama a recepción.`,
      });
    }

    await reserva.deleteOne();
    // Liberamos la plaza (sin bajar nunca de 0)
    if (clase) {
      await req.Clase.updateOne({ _id: clase._id, plazasOcupadas: { $gt: 0 } }, { $inc: { plazasOcupadas: -1 } });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
