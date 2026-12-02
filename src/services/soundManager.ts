import { Audio as ExpoAudio, AVPlaybackStatus } from 'expo-av';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

type SoundKey = 'intro' | 'anthem' | 'correct' | 'incorrect';

const SOUND_ASSETS: Record<SoundKey, number> = {
  intro: require('../../assets/sounds/intro_riser.mp3'),
  anthem: require('../../assets/sounds/intro_anthem.mp3'),
  correct: require('../../assets/sounds/correct.mp3'),
  incorrect: require('../../assets/sounds/incorrect.mp3'),
};

class SoundManagerService {
  private sounds: Partial<Record<SoundKey, ExpoAudio.Sound>> = {};
  private webAudio: Partial<Record<SoundKey, HTMLAudioElement>> = {};
  private introDurationMs = 4500;
  private initialized = false;
  private enabled = true;

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopAll().catch(() => {});
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  getIntroDurationMs(): number {
    return this.introDurationMs;
  }

  async preload(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    // Web: use native HTMLAudioElement for instant, zero-delay playback
    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.Audio !== 'undefined') {
      for (const key of Object.keys(SOUND_ASSETS) as SoundKey[]) {
        try {
          const raw = SOUND_ASSETS[key] as unknown;
          const src = typeof raw === 'string' ? raw : (raw as { uri?: string })?.uri ?? '';
          if (!src) continue;
          const el = new window.Audio(src);
          el.preload = 'auto';
          el.volume = 0.7;
          if (key === 'intro') {
            el.addEventListener('loadedmetadata', () => {
              if (Number.isFinite(el.duration) && el.duration > 0) {
                this.introDurationMs = Math.max(1500, Math.round(el.duration * 1000));
              }
            });
          }
          el.load();
          this.webAudio[key] = el;
        } catch {
          // Never crash if audio fails to load
        }
      }
      return;
    }

    // Native (iOS / Android): use expo-av
    try {
      await ExpoAudio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: false,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch {
      // Ignore
    }

    await Promise.all(
      (Object.keys(SOUND_ASSETS) as SoundKey[]).map(async (key) => {
        try {
          const { sound, status } = await ExpoAudio.Sound.createAsync(SOUND_ASSETS[key], {
            shouldPlay: false,
            volume: 0.7,
          });
          this.sounds[key] = sound;
          if (key === 'intro' && status.isLoaded && typeof status.durationMillis === 'number') {
            this.introDurationMs = Math.max(1500, status.durationMillis);
          }
        } catch {
          // Never crash
        }
      })
    );
  }

  private playWebSync(key: SoundKey): void {
    const el = this.webAudio[key];
    if (!el) return;
    try {
      // Stop other feedback sounds so they never overlap
      if (key !== 'intro') {
        for (const k of ['correct', 'incorrect'] as const) {
          const other = this.webAudio[k];
          if (other && !other.paused) {
            other.pause();
            other.currentTime = 0;
          }
        }
      }
      el.currentTime = key === 'correct' ? 2.0 : key === 'incorrect' ? 2.0 : 0;
      el.play().catch(() => {});
    } catch {
      // Ignore
    }
  }

  private async stopFeedbackSounds(): Promise<void> {
    for (const key of ['correct', 'incorrect'] as const) {
      const sound = this.sounds[key];
      if (!sound) continue;
      try {
        const status: AVPlaybackStatus = await sound.getStatusAsync();
        if (status.isLoaded && status.isPlaying) {
          await sound.stopAsync();
        }
      } catch {
        // Ignore
      }
    }
  }

  async playCorrect(): Promise<void> {
    if (!this.enabled) return;
    await this.preload();
    if (Platform.OS === 'web') {
      this.playWebSync('correct');
      return;
    }
    await this.stopFeedbackSounds();
    const sound = this.sounds.correct;
    if (!sound) return;
    try {
      await sound.setPositionAsync(2000);
      await sound.playAsync();
    } catch {
      // Ignore
    }
  }

  async playIncorrect(): Promise<void> {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
    if (!this.enabled) return;
    await this.preload();
    if (Platform.OS === 'web') {
      this.playWebSync('incorrect');
      return;
    }
    await this.stopFeedbackSounds();
    const sound = this.sounds.incorrect;
    if (!sound) return;
    try {
      await sound.setPositionAsync(2000);
      await sound.playAsync();
    } catch {
      // Ignore
    }
  }

  async playIntro(): Promise<void> {
    if (!this.enabled) return;
    await this.preload();
    if (Platform.OS === 'web') {
      this.playWebSync('intro');
      return;
    }
    const sound = this.sounds.intro;
    if (!sound) return;
    try {
      await sound.setPositionAsync(2000);
      await sound.playAsync();
    } catch {
      // Ignore
    }
  }

  private anthemTimer: ReturnType<typeof setTimeout> | null = null;
  private anthemFadeTimer: ReturnType<typeof setInterval> | null = null;

  async playAnthem10s(): Promise<void> {
    if (!this.enabled) return;
    await this.preload();
    if (this.anthemTimer) {
      clearTimeout(this.anthemTimer);
      this.anthemTimer = null;
    }
    if (this.anthemFadeTimer) {
      clearInterval(this.anthemFadeTimer);
      this.anthemFadeTimer = null;
    }
    if (Platform.OS === 'web') {
      const el = this.webAudio.anthem;
      if (el) el.volume = 0.7;
      this.playWebSync('anthem');
    } else {
      const sound = this.sounds.anthem;
      if (sound) {
        try {
          await sound.setVolumeAsync(0.7);
          await sound.setPositionAsync(0);
          await sound.playAsync();
        } catch {
          // Ignore
        }
      }
    }

    // Start slow, smooth fade-out at 7s over 5s (70% -> 0%, total 12s)
    this.anthemTimer = setTimeout(() => {
      let step = 0;
      const totalSteps = 100;
      this.anthemFadeTimer = setInterval(() => {
        step += 1;
        const vol = Math.max(0, 0.7 * (1 - step / totalSteps));
        if (Platform.OS === 'web') {
          const el = this.webAudio.anthem;
          if (el) el.volume = vol;
        } else {
          this.sounds.anthem?.setVolumeAsync(vol).catch(() => {});
        }
        if (step >= totalSteps) {
          this.stopAnthem().catch(() => {});
        }
      }, 50);
    }, 7000);
  }

  async stopAnthem(): Promise<void> {
    if (this.anthemTimer) {
      clearTimeout(this.anthemTimer);
      this.anthemTimer = null;
    }
    if (this.anthemFadeTimer) {
      clearInterval(this.anthemFadeTimer);
      this.anthemFadeTimer = null;
    }
    if (Platform.OS === 'web') {
      const el = this.webAudio.anthem;
      if (el) {
        el.pause();
        el.currentTime = 0;
        el.volume = 0.7;
      }
      return;
    }
    const sound = this.sounds.anthem;
    if (!sound) return;
    try {
      await sound.stopAsync();
      await sound.setVolumeAsync(0.7);
    } catch {
      // Ignore
    }
  }

  async stopIntro(): Promise<void> {
    if (Platform.OS === 'web') {
      const el = this.webAudio.intro;
      if (el) {
        el.pause();
        el.currentTime = 0;
      }
      return;
    }
    const sound = this.sounds.intro;
    if (!sound) return;
    try {
      await sound.stopAsync();
    } catch {
      // Ignore
    }
  }

  async stopAll(): Promise<void> {
    if (Platform.OS === 'web') {
      for (const el of Object.values(this.webAudio)) {
        if (el) {
          el.pause();
          el.currentTime = 0;
        }
      }
      return;
    }
    await Promise.all([this.stopIntro(), this.stopFeedbackSounds()]);
  }
}

export const SoundManager = new SoundManagerService();
