import { Router } from "express";
import prisma from "../lib/prisma.js";

const router = Router();

type GlobalStatus =
  | "OPERATIONAL"
  | "DEGRADED"
  | "MAJOR_OUTAGE"
  | "MAINTENANCE";

function calculateGlobalStatus(
  services: { status: string }[],
  activeIncidents: { severity: string }[]
): GlobalStatus {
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

router.get("/", async (req, res) => {
  try {
    const services = await prisma.monitoredService.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    const activeIncidents = await prisma.incident.findMany({
      where: {
        status: {
          not: "RESOLVED",
        },
      },
      include: {
        service: {
          select: {
            id: true,
            name: true,
            status: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json({
      globalStatus: calculateGlobalStatus(services, activeIncidents),
      services: services.map((service) => ({
        id: service.id,
        name: service.name,
        description: service.description,
        status: service.status,
        updatedAt: service.updatedAt,
      })),
      activeIncidents: activeIncidents.map((incident) => ({
        id: incident.id,
        title: incident.title,
        description: incident.description,
        status: incident.status,
        severity: incident.severity,
        service: {
          id: incident.service.id,
          name: incident.service.name,
          status: incident.service.status,
        },
        createdAt: incident.createdAt,
        updatedAt: incident.updatedAt,
      })),
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch public status",
    });
  }
});

export default router;