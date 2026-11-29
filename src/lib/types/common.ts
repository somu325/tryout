export type ServiceState = "up" | "down" | "unconfigured";

export interface ServiceHealth {
  status: ServiceState;
  latencyMs: number | null;
  configured: boolean;
  message?: string;
}

export interface SystemHealthReport {
  status: "healthy" | "degraded";
  timestamp: string;
  uptimeSeconds: number;
  services: {
    postgres: ServiceHealth;
    redis: ServiceHealth;
  };
}

export interface ApiSuccessResponse<T> {
  ok: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiErrorResponse {
  ok: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export interface SessionData {
  id: string;
  userLabel: string;
  role: string;
  createdAt: string;
  lastSeenAt: string;
  metadata?: Record<string, string>;
}

export interface LearningItem {
  id: number;
  slug: string;
  title: string;
  summary: string;
  xmlPayload: string;
  createdAt: string;
}
