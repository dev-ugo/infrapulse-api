export type IncidentStatus =
  | "INVESTIGATING"
  | "IDENTIFIED"
  | "MONITORING"
  | "RESOLVED";

export type IncidentSeverity = "MINOR" | "MAJOR" | "CRITICAL";

export interface Incident {
  id: string;
  serviceId: string;
  title: string;
  description?: string;
  status: IncidentStatus;
  severity: IncidentSeverity;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}