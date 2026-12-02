import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { AudioMeta, DialectId } from '../types/content';

export interface PlaybackOutcome {
  mode: 'native_recording' | 'kurdish_mms_tts' | 'tts_emergency_fallback' | 'unavailable';
  message?: string;
}

const HF_MODELS: Record<DialectId, string> = {
  kurmanci: 'facebook/mms-tts-kmr-script_latin',
  sorani: 'razhan/mms-tts-ckb',
};

const ttsAudioCache = new Map<string, string>();

async function tryKurdishMmsTts(
  text: string,
  dialect: DialectId,
  slow?: boolean
): Promise<boolean> {
  if (Platform.OS !== 'web' || typeof Audio === 'undefined' || typeof fetch === 'undefined') {
    return false;
  }

  const customUrl = process.env.EXPO_PUBLIC_KURDISH_TTS_URL;
  const hfToken = process.env.EXPO_PUBLIC_HF_TOKEN;
  if (!customUrl && !hfToken) {
    return false;
  }

  const cacheKey = `${dialect}:${text}`;
  let objectUrl = ttsAudioCache.get(cacheKey);

  if (!objectUrl) {
    const endpoint = customUrl
      ? `${customUrl.replace(/\/$/, '')}/tts`
      : `https://api-inference.huggingface.co/models/${HF_MODELS[dialect]}`;

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (!customUrl && hfToken) {
      headers.Authorization = `Bearer ${hfToken}`;
    }

    const body = customUrl
      ? JSON.stringify({ text, dialect })
      : JSON.stringify({ inputs: text });

    const res = await fetch(endpoint, { method: 'POST', headers, body });
    if (!res.ok) {
      return false;
    }

    const blob = await res.blob();
    objectUrl = URL.createObjectURL(blob);
    ttsAudioCache.set(cacheKey, objectUrl);
  }

  const player = new Audio(objectUrl);
  player.playbackRate = slow ? 0.75 : 1.0;
  await player.play();
  return true;
}

/**
 * Plays vocabulary/sentence audio.
 * - Priority 1: Native-speaker audio recording when `status === 'recorded'` and `nativeFile` exists.
 * - Priority 2: Kurdish-specific MMS TTS (`facebook/mms-tts-kmr-script_latin` / `razhan/mms-tts-ckb`)
 *   when `EXPO_PUBLIC_HF_TOKEN` or `EXPO_PUBLIC_KURDISH_TTS_URL` is configured.
 * - Priority 3 (Emergency fallback only): Device TTS via expo-speech / Web Speech API.
 */
export async function playKurdishAudio(
  audio: AudioMeta,
  options: { slow?: boolean; dialect?: DialectId } = {}
): Promise<PlaybackOutcome> {
  if (audio.status === 'recorded' && audio.nativeFile) {
    // Web HTMLAudio / native asset hook ready for real MP3/WAV recordings
    if (Platform.OS === 'web' && typeof Audio !== 'undefined') {
      try {
        const player = new Audio(audio.nativeFile);
        player.playbackRate = options.slow ? 0.75 : 1.0;
        await player.play();
        return { mode: 'native_recording' };
      } catch {
        // Fall through to Kurdish MMS TTS / emergency fallback if asset fails to load
      }
    }
  }

  try {
    const playedMms = await tryKurdishMmsTts(
      audio.ttsFallbackText,
      options.dialect ?? 'kurmanci',
      options.slow
    );
    if (playedMms) {
      return { mode: 'kurdish_mms_tts' };
    }
  } catch {
    // Fall through to emergency device TTS
  }

  // Emergency TTS fallback (clearly flagged in UI)
  try {
    await Speech.stop();
    Speech.speak(audio.ttsFallbackText, {
      rate: options.slow ? 0.7 : 0.92,
      language: 'tr-TR', // Closest widely supported phoneme fallback for Hawar when ku/ckb voices are absent
    });
    return {
      mode: 'tts_emergency_fallback',
      message: 'TTS emergency fallback active — native speaker recording pending.',
    };
  } catch {
    return {
      mode: 'unavailable',
      message: 'Audio playback unavailable on this device.',
    };
  }
}

export function stopKurdishAudio(): void {
  Speech.stop().catch(() => {});
}
