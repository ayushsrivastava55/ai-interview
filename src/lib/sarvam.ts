const SARVAM_BASE_URL = "https://api.sarvam.ai";

function getApiKey(): string {
  const key = process.env.SARVAM_API_KEY;
  if (!key) throw new Error("SARVAM_API_KEY is not set");
  return key;
}

export async function speechToText(
  audioBlob: Blob,
  languageCode: string = "unknown"
): Promise<{ transcript: string; languageCode: string | null }> {
  const formData = new FormData();
  formData.append("file", audioBlob, "audio.webm");
  formData.append("model", "saaras:v3");
  formData.append("language_code", languageCode);

  const response = await fetch(`${SARVAM_BASE_URL}/speech-to-text`, {
    method: "POST",
    headers: {
      "api-subscription-key": getApiKey(),
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Sarvam STT error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return {
    transcript: data.transcript || "",
    languageCode: data.language_code || null,
  };
}

export async function textToSpeech(
  text: string,
  targetLanguageCode: string = "en-IN",
  speaker: string = "arya"
): Promise<string> {
  const response = await fetch(`${SARVAM_BASE_URL}/text-to-speech`, {
    method: "POST",
    headers: {
      "api-subscription-key": getApiKey(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      target_language_code: targetLanguageCode,
      speaker,
      model: "bulbul:v2",
      pace: 1.2,
      speech_sample_rate: 22050,
      output_audio_codec: "mp3",
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Sarvam TTS error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  // Returns base64-encoded audio in audios[0]
  return data.audios[0];
}
