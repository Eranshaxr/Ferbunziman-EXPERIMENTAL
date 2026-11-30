import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { AudioMeta } from '../types/content';

export interface PlaybackOutcome {
  mode: 'native_recording' | 'tts_emergency_fallback' | 'unavailable';
  message?: string;
}

/**
 * Plays vocabulary/sentence audio.
 * - Priority 1: Native-speaker audio recording when `status === 'recorded'` and `nativeFile` exists.
 * - Priority 2 (Emergency fallback only): Device TTS via expo-speech / Web Speech API,
 *   explicitly reported to the UI so learners know native audio is still pending.
 */
export async function playKurdishAudio(
  audio: AudioMeta,
  options: { slow?: boolean } = {}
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
        // Fall through to marked TTS emergency fallback if asset fails to load
      }
    }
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
