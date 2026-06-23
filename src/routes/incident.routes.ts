import { Router } from "express";
import { randomUUID } from "crypto";
import type {
  Incident,
  IncidentSeverity,
  IncidentStatus,
} from "../types/incident.types.js";
import { incidents, services } from "../data/in-memory.db.js";

const router = Router();

const allowedStatuses: IncidentStatus[] = [
  "INVESTIGATING",
  "IDENTIFIED",
  "MONITORING",
  "RESOLVED",
];

const allowedSeverities: IncidentSeverity[] = ["MINOR", "MAJOR", "CRITICAL"];

router.get("/", (req, res) => {
  res.json(incidents);
});

router.post("/", (req, res) => {
  const { serviceId, title, description, severity } = req.body;

  if (!serviceId || typeof serviceId !== "string") {
    return res.status(400).json({
      message: "serviceId is required",
    });
  }

  if (!title || typeof title !== "string") {
    return res.status(400).json({
      message: "Incident title is required",
    });
  }

  if (!allowedSeverities.includes(severity)) {
    return res.status(400).json({
      message: "Invalid incident severity",
      allowedSeverities,
    });
  }

  const relatedService = services.find((service) => service.id === serviceId);

  if (!relatedService) {
    return res.status(404).json({
      message: "Related service not found",
    });
  }

  const now = new Date().toISOString();

  const newIncident: Incident = {
    id: randomUUID(),
    serviceId,
    title,
    description,
    severity,
    status: "INVESTIGATING",
    createdAt: now,
    updatedAt: now,
  };

  incidents.push(newIncident);

  if (relatedService.status === "OPERATIONAL") {
    relatedService.status = severity === "CRITICAL" ? "DOWN" : "DEGRADED";
    relatedService.updatedAt = now;
  }

  return res.status(201).json(newIncident);
});

router.get("/:id", (req, res) => {
  const incident = incidents.find((incident) => incident.id === req.params.id);

  if (!incident) {
    return res.status(404).json({
      message: "Incident not found",
    });
  }

  return res.json(incident);
});

router.patch("/:id/status", (req, res) => {
  const { status } = req.body;

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      message: "Invalid incident status",
      allowedStatuses,
    });
  }

  const incident = incidents.find((incident) => incident.id === req.params.id);

  if (!incident) {
    return res.status(404).json({
      message: "Incident not found",
    });
  }

  const now = new Date().toISOString();

  incident.status = status;
  incident.updatedAt = now;

  if (status === "RESOLVED") {
    incident.resolvedAt = now;

    const relatedService = services.find(
      (service) => service.id === incident.serviceId
    );

    if (relatedService) {
      relatedService.status = "OPERATIONAL";
      relatedService.updatedAt = now;
    }
  }

  return res.json(incident);
});

export default router;