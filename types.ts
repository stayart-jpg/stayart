export enum AppMode {
  EDIT = 'EDIT',
  GENERATE = 'GENERATE'
}

export enum ImageSize {
  SIZE_1K = '1K',
  SIZE_2K = '2K',
  SIZE_4K = '4K'
}

export interface GeneratedImage {
  url: string;
  blob?: Blob;
}

export interface ProcessingState {
  isLoading: boolean;
  error: string | null;
  step: string; // e.g., "Uploading", "Thinking", "Rendering"
}