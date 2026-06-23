import { Router } from "express";
import prisma from "../lib/prisma.js";
import { IncidentSeverity, IncidentStatus } from "@prisma/client";

const router = Router();

const allowedStatuses: IncidentStatus[] = [
  "INVESTIGATING",
  "IDENTIFIED",
  "MONITORING",
  "RESOLVED",
];

const allowedSeverities: IncidentSeverity[] = ["MINOR", "MAJOR", "CRITICAL"];

function getServiceStatusFromSeverity(severity: IncidentSeverity) {
  return severity === "CRITICAL" ? "DOWN" : "DEGRADED";
}

router.get("/", async (req, res) => {
  try {
    const incidents = await prisma.incident.findMany({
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

    return res.json(incidents);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch incidents",
    });
  }
});

router.post("/", async (req, res) => {
  try {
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

    const incident = await prisma.$transaction(async (tx) => {
      const relatedService = await tx.monitoredService.findUnique({
        where: {
          id: serviceId,
        },
      });

      if (!relatedService) {
        throw new Error("SERVICE_NOT_FOUND");
      }

      const newIncident = await tx.incident.create({
        data: {
          serviceId,
          title,
          description,
          severity,
          status: "INVESTIGATING",
        },
      });

      await tx.monitoredService.update({
        where: {
          id: serviceId,
        },
        data: {
          status: getServiceStatusFromSeverity(severity),
        },
      });

      return newIncident;
    });

    return res.status(201).json(incident);
  } catch (error) {
    if (error instanceof Error && error.message === "SERVICE_NOT_FOUND") {
      return res.status(404).json({
        message: "Related service not found",
      });
    }

    return res.status(500).json({
      message: "Failed to create incident",
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const incident = await prisma.incident.findUnique({
      where: {
        id: req.params.id,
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
    });

    if (!incident) {
      return res.status(404).json({
        message: "Incident not found",
      });
    }

    return res.json(incident);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch incident",
    });
  }
});

router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid incident status",
        allowedStatuses,
      });
    }

    const incident = await prisma.$transaction(async (tx) => {
      const existingIncident = await tx.incident.findUnique({
        where: {
          id: req.params.id,
        },
      });

      if (!existingIncident) {
        throw new Error("INCIDENT_NOT_FOUND");
      }

      const updatedIncident = await tx.incident.update({
        where: {
          id: req.params.id,
        },
        data: {
          status,
          resolvedAt: status === "RESOLVED" ? new Date() : null,
        },
      });

      if (status === "RESOLVED") {
        const remainingActiveIncidents = await tx.incident.findMany({
          where: {
            serviceId: existingIncident.serviceId,
            status: {
              not: "RESOLVED",
            },
          },
        });

        if (remainingActiveIncidents.length === 0) {
          await tx.monitoredService.update({
            where: {
              id: existingIncident.serviceId,
            },
            data: {
              status: "OPERATIONAL",
            },
          });
        } else {
          const hasCriticalIncident = remainingActiveIncidents.some(
            (incident) => incident.severity === "CRITICAL"
          );

          await tx.monitoredService.update({
            where: {
              id: existingIncident.serviceId,
            },
            data: {
              status: hasCriticalIncident ? "DOWN" : "DEGRADED",
            },
          });
        }
      }

      return updatedIncident;
    });

    return res.json(incident);
  } catch (error) {
    if (error instanceof Error && error.message === "INCIDENT_NOT_FOUND") {
      return res.status(404).json({
        message: "Incident not found",
      });
    }

    return res.status(500).json({
      message: "Failed to update incident status",
    });
  }
});

export default router;