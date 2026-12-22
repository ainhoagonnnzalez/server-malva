// routes/clases.routes.js
// Todas las rutas empiezan por /api/clases (lo pone app.js)
// El modelo llega en req.Clase (ver app.js): cada petición usa su propia conexión.
const router = require("express").Router();
const { necesitaSesion, soloAdmin } = require("../middleware/auth");

// Orden de los días para que el horario salga de lunes a sábado
const ORDEN_DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

// GET /api/clases  → todas las clases
// Filtros opcionales: /api/clases?dia=lunes&tipo=Reformer
router.get("/", async (req, res, next) => {
  try {
    const filtro = {};
    if (req.query.dia) filtro.dia = req.query.dia;
    if (req.query.tipo) filtro.tipo = req.query.tipo;

    const clases = await req.Clase.find(filtro);

    clases.sort(
      (a, b) =>
        ORDEN_DIAS.indexOf(a.dia) - ORDEN_DIAS.indexOf(b.dia) ||
        a.hora.localeCompare(b.hora)
    );

    res.json(clases);
  } catch (error) {
    next(error);
  }
});

// GET /api/clases/:id  → una clase
router.get("/:id", async (req, res, next) => {
  try {
    const clase = await req.Clase.findById(req.params.id);
    if (!clase) return res.status(404).json({ mensaje: "Clase no encontrada" });
    res.json(clase);
  } catch (error) {
    next(error);
  }
});

// POST /api/clases  → crear una clase
router.post("/", necesitaSesion, soloAdmin, async (req, res, next) => {
  try {
    const nueva = await req.Clase.create(req.body);
    res.status(201).json(nueva);
  } catch (error) {
    next(error);
  }
});

// PUT /api/clases/:id  → editar una clase
router.put("/:id", necesitaSesion, soloAdmin, async (req, res, next) => {
  try {
    const actualizada = await req.Clase.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after", // devuelve la clase ya cambiada
      runValidators: true, // aplica las reglas del modelo también al editar
    });
    if (!actualizada) return res.status(404).json({ mensaje: "Clase no encontrada" });
    res.json(actualizada);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/clases/:id  → borrar una clase
router.delete("/:id", necesitaSesion, soloAdmin, async (req, res, next) => {
  try {
    const borrada = await req.Clase.findByIdAndDelete(req.params.id);
    if (!borrada) return res.status(404).json({ mensaje: "Clase no encontrada" });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

// POST /api/clases/:id/reservar  → ocupar una plaza (hace falta haber iniciado sesión)
// El pago no se hace aquí: se paga en el centro el día de la clase.
router.post("/:id/reservar", necesitaSesion, async (req, res, next) => {
  try {
    const usuaria = req.usuaria._id;

    const yaReservada = await req.Reserva.exists({ usuaria, clase: req.params.id });
    if (yaReservada) return res.status(409).json({ mensaje: "Ya tienes plaza en esta clase" });

    // Solo suma 1 si todavía quedan plazas. Se hace en una sola operación
    // para que dos personas no se queden con la última plaza a la vez.
    const clase = await req.Clase.findOneAndUpdate(
      {
        _id: req.params.id,
        $expr: { $lt: ["$plazasOcupadas", "$plazasTotales"] },
      },
      { $inc: { plazasOcupadas: 1 } },
      { returnDocument: "after" }
    );

    if (!clase) {
      return res.status(409).json({ mensaje: "No quedan plazas en esta clase" });
    }

    try {
      const reserva = await req.Reserva.create({ usuaria, clase: clase._id });
      res.status(201).json({ clase, reserva });
    } catch (error) {
      // Si no se ha podido guardar la reserva (por ejemplo, doble clic muy rápido),
      // devolvemos la plaza para que el contador no quede mal
      await req.Clase.updateOne({ _id: clase._id }, { $inc: { plazasOcupadas: -1 } });
      if (error.code === 11000) return res.status(409).json({ mensaje: "Ya tienes plaza en esta clase" });
      throw error;
    }
  } catch (error) {
    next(error);
  }
});

module.exports = router;