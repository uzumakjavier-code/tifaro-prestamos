const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

mongoose.connect("mongodb://127.0.0.1:27017/prestamos");

const Solicitud = mongoose.model("Solicitud", {
  nombre: String,
  cedula: String,
  monto: Number,
  estado: { type: String, default: "pendiente" },
  fotoCedula: String,
});

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

app.post("/api/solicitud", upload.single("foto"), async (req, res) => {
  const nueva = new Solicitud({
    nombre: req.body.nombre,
    cedula: req.body.cedula,
    monto: req.body.monto,
    fotoCedula: req.file.filename,
  });

  await nueva.save();
  res.json({ mensaje: "Solicitud guardada" });
});

app.get("/api/solicitudes", async (req, res) => {
  const datos = await Solicitud.find();
  res.json(datos);
});

app.post("/api/aprobar/:id", async (req, res) => {
  await Solicitud.findByIdAndUpdate(req.params.id, { estado: "aprobado" });
  res.json({ ok: true });
});

app.post("/api/rechazar/:id", async (req, res) => {
  await Solicitud.findByIdAndUpdate(req.params.id, { estado: "rechazado" });
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Servidor corriendo");
});

