export interface BlueprintConfig {
  landmarkName: string;
  additionalDetails: string;
  style: 'blueprint' | 'sketch' | 'technical';
}

export interface GenerationResult {
  imageUrl: string;
  description?: string;
}

export enum AppState {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  GENERATING = 'GENERATING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}