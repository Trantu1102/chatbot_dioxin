
export type Role = 'user' | 'bot' | 'system';

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: Date;
}

export interface WebhookResponse {
  output?: string;
  response?: string;
  message?: string;
  text?: string;
}
