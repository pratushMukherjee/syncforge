export interface JwtPayload {
  userId: number;
  email: string;
  role: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  role?: string;
}

export interface CreateIntegrationRequest {
  name: string;
  sourceSystem: string;
  targetSystem: string;
  config: Record<string, unknown>;
}

export interface UpdateIntegrationRequest {
  name?: string;
  sourceSystem?: string;
  targetSystem?: string;
  status?: string;
  config?: Record<string, unknown>;
}

export interface TriggerSyncRequest {
  integrationId: number;
}

export interface WebhookPayload {
  eventType: string;
  data: Record<string, unknown>;
}
