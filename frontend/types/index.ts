export interface User {
    id: number;
    email: string;
    name?: string;
    createdAt: Date;
  }
  
  export interface Profile {
    id: number;
    userId: number;
    data: Record<string, any>;
    updatedAt: Date;
  }
  
  export interface ChatMessage {
    id: number;
    userId: number;
    role: 'user' | 'assistant';
    message: string;
    createdAt: Date;
  }
  
  export interface ChatResponse {
    response: string;
    severity: 'low' | 'medium' | 'high';
    doctor_advised: boolean;
    retrieved_knowledge: string[];
  }