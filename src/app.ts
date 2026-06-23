import express from "express";
import cors from "cors";
import serviceRoutes from './routes/service.routes.js';
import incidentRoutes from "./routes/incident.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "InfraPulse API is running"
  });
});

app.use("/api/services", serviceRoutes);
app.use("/api/incidents", incidentRoutes);

export default app;