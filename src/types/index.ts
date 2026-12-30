// Basic interfaces.
export interface ProcessingState {
  summarizing: boolean;
  translating: boolean;
}

export interface Message {
  id: string;
  text: string;
  detectedLanguage?: string;
  confidence?: number;
  summary?: string;
  translation?: string;
  processing?: ProcessingState;
}

export interface Language {
  value: string;
  label: string;
}
