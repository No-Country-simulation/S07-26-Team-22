import express from "express";
import dotenv from "dotenv";
import emailRoutes from "./routes/email.routes";
import authRoutes from "./routes/auth.routes";
import calculatorRoutes from "./routes/calculator.routes";
import outreachRoutes from "./routes/outreach.routes";
import { prisma } from "./lib/prisma";
import { trackInvitationController } from "./controllers/outreach.controller";

dotenv.config();

const app = express();

app.use(express.json());

// Rutas de la API
app.use("/api/auth", authRoutes);
app.use("/api", calculatorRoutes);
app.use("/api/outreach", outreachRoutes);
app.use(emailRoutes);

app.get("/", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.send("Conectado a la base de datos ✅");
  } catch (error) {
    console.error("Error de conexión:", error);
    res.status(500).send("Error al conectar con la base de datos ❌");
  }
});

app.get("/api/t/:token", trackInvitationController);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
