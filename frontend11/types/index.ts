/* ——— User ——— */
export interface User {
  id: number;
  email: string;
  name?: string;
  createdAt: Date;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  avatarUrl?: string;
}

/* ——— Profile ——— */
export interface Profile {
  id: number;
  userId: number;
  data: Record<string, any>;
  updatedAt: Date;
}

/* ——— Chat ——— */
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  severity?: 'low' | 'medium' | 'high';
  doctorAdvised?: boolean;
}

export interface ChatResponse {
  response: string;
  severity: 'low' | 'medium' | 'high';
  doctor_advised: boolean;
  retrieved_knowledge: string[];
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  model: string;
  createdAt: Date;
  updatedAt: Date;
}

/* ——— Settings ——— */
export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  notifications: {
    push: boolean;
    email: boolean;
  };
  defaultModel: string;
}

/* ——— Models ——— */
export interface ModelInfo {
  name: string;
  description: string;
  speed: 'very_fast' | 'fast' | 'medium' | 'slow';
  quality: 'fair' | 'good' | 'excellent' | 'best';
}