import { Router } from "express";
import { randomUUID } from "crypto";
import type { MonitoredService, ServiceStatus } from "../types/services.types.js";
import { services } from "../data/in-memory.db.js";

const router = Router();

const allowedStatuses: ServiceStatus[] = [
  "OPERATIONAL",
  "DEGRADED",
  "DOWN",
  "MAINTENANCE",
];

router.get("/", (req, res) => {
  res.json(services);
});

router.post("/", (req, res) => {
  const { name, description } = req.body;

  if (!name || typeof name !== "string") {
    return res.status(400).json({
      message: "Service name is required",
    });
  }

  const now = new Date().toISOString();

  const newService: MonitoredService = {
    id: randomUUID(),
    name,
    description,
    status: "OPERATIONAL",
    createdAt: now,
    updatedAt: now,
  };

  services.push(newService);

  return res.status(201).json(newService);
});

router.get("/:id", (req, res) => {
  const service = services.find((service) => service.id === req.params.id);

  if (!service) {
    return res.status(404).json({
      message: "Service not found",
    });
  }

  return res.json(service);
});

router.patch("/:id/status", (req, res) => {
  const { status } = req.body;

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: "Invalid service status",
      allowedStatuses,
    });
  }

  const service = services.find((service) => service.id === req.params.id);

  if (!service) {
    return res.status(404).json({
      message: "Service not found",
    });
  }

  service.status = status;
  service.updatedAt = new Date().toISOString();

  return res.json(service);
});

router.delete("/:id", (req, res) => {
  const serviceIndex = services.findIndex(
    (service) => service.id === req.params.id
  );

  if (serviceIndex === -1) {
    return res.status(404).json({
      message: "Service not found",
    });
  }

  services.splice(serviceIndex, 1);

  return res.status(204).send();
});

export default router;