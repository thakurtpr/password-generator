export enum GeneratorMode {
  STANDARD = 'STANDARD',
  AI_THEMATIC = 'AI_THEMATIC',
}

export interface PasswordConfig {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
}

export interface PasswordHistoryItem {
  id: string;
  value: string;
  timestamp: number;
  source: 'Local' | 'AI';
  strengthScore: number; // 0-4
}

export interface AiGenerationResult {
  password: string;
  explanation: string;
}

export enum AiState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}
