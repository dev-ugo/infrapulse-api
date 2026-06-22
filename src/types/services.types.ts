export type ServiceStatus = "OPERATIONAL" | "DEGRADED" | "DOWN" | "MAINTENANCE";

export interface MonitoredService {
  id: string;
  name: string;
  description?: string;
  status: ServiceStatus;
  createdAt: string;
  updatedAt: string;
}