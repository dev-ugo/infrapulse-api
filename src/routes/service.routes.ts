import { Router } from "express";
import prisma from "../lib/prisma.js";
import { ServiceStatus } from "@prisma/client";

const router = Router();

const allowedStatuses: ServiceStatus[] = [
  "OPERATIONAL",
  "DEGRADED",
  "DOWN",
  "MAINTENANCE",
];

router.get("/", async (req, res) => {
  try {
    const services = await prisma.monitoredService.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.json(services);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch services",
    });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || typeof name !== "string") {
      return res.status(400).json({
        message: "Service name is required",
      });
    }

    const newService = await prisma.monitoredService.create({
      data: {
        name,
        description,
      },
    });

    return res.status(201).json(newService);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create service",
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const service = await prisma.monitoredService.findUnique({
      where: {
        id: req.params.id,
      },
    });

    if (!service) {
      return res.status(404).json({
        message: "Service not found",
      });
    }

    return res.json(service);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch service",
    });
  }
});

router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid service status",
        allowedStatuses,
      });
    }

    const existingService = await prisma.monitoredService.findUnique({
      where: {
        id: req.params.id,
      },
    });

    if (!existingService) {
      return res.status(404).json({
        message: "Service not found",
      });
    }

    const updatedService = await prisma.monitoredService.update({
      where: {
        id: req.params.id,
      },
      data: {
        status,
      },
    });

    return res.json(updatedService);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update service status",
    });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const existingService = await prisma.monitoredService.findUnique({
      where: {
        id: req.params.id,
      },
    });

    if (!existingService) {
      return res.status(404).json({
        message: "Service not found",
      });
    }

    await prisma.monitoredService.delete({
      where: {
        id: req.params.id,
      },
    });

    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete service",
    });
  }
});

export default router;