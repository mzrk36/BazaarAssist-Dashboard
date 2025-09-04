
export enum Role {
  USER = 'user',
  ASSISTANT = 'assistant',
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  createdAt: Date;
}

export interface Conversation {
  id: string;
  messages: Message[];
  createdAt: Date;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
}
