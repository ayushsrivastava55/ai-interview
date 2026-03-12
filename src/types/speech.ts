export interface STTResponse {
  transcript: string;
}

export interface TTSRequest {
  text: string;
  targetLanguageCode?: string;
  speaker?: string;
}
