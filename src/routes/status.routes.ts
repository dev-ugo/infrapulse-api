import { Router } from "express";
import { incidents, services } from "../data/in-memory.db.js";

const router = Router();

type GlobalStatus =
  | "OPERATIONAL"
  | "DEGRADED"
  | "MAJOR_OUTAGE"
  | "MAINTENANCE";

function calculateGlobalStatus(): GlobalStatus {
  const activeIncidents = incidents.filter(
    (incident) => incident.status !== "RESOLVED"
  );

  const hasDownService = services.some((service) => service.status === "DOWN");
  const hasDegradedService = services.some(
    (service) => service.status === "DEGRADED"
  );
  const hasMaintenanceService = services.some(
    (service) => service.status === "MAINTENANCE"
  );

  const hasCriticalIncident = activeIncidents.some(
    (incident) => incident.severity === "CRITICAL"
  );

  if (hasDownService || hasCriticalIncident) {
    return "MAJOR_OUTAGE";
  }

  if (hasDegradedService || activeIncidents.length > 0) {
    return "DEGRADED";
  }

  if (hasMaintenanceService) {
    return "MAINTENANCE";
  }

  return "OPERATIONAL";
}

router.get("/", (req, res) => {
  const activeIncidents = incidents.filter(
    (incident) => incident.status !== "RESOLVED"
  );

  const enrichedIncidents = activeIncidents.map((incident) => {
    const relatedService = services.find(
      (service) => service.id === incident.serviceId
    );

    return {
      id: incident.id,
      title: incident.title,
      description: incident.description,
      status: incident.status,
      severity: incident.severity,
      service: relatedService
        ? {
            id: relatedService.id,
            name: relatedService.name,
            status: relatedService.status,
          }
        : null,
      createdAt: incident.createdAt,
      updatedAt: incident.updatedAt,
    };
  });

  return res.json({
    globalStatus: calculateGlobalStatus(),
    services: services.map((service) => ({
      id: service.id,
      name: service.name,
      description: service.description,
      status: service.status,
      updatedAt: service.updatedAt,
    })),
    activeIncidents: enrichedIncidents,
  });
});

export default router;