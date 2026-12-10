// Web Audio Synthesizer, Web Speech API, and Custom Audio Recording & Upload Manager

export interface CustomAudioMeta {
  dataUrl: string;
  name: string;
  size: number;
  updatedAt: number;
}

class SoundService {
  private ctx: AudioContext | null = null;
  private currentAudioElement: HTMLAudioElement | null = null;
  private soundEnabled: boolean = true;
  private effectsEnabled: boolean = true;
  private ttsEnabled: boolean = true;
  private volume: number = 0.8;
  private speechRate: number = 0.9;
  private customAudioMap: Record<string, CustomAudioMeta> = {};

  constructor() {
    // Load persisted preferences if available
    try {
      const saved = localStorage.getItem("alaroos_sound_settings");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.soundEnabled === "boolean") this.soundEnabled = parsed.soundEnabled;
        if (typeof parsed.effectsEnabled === "boolean") this.effectsEnabled = parsed.effectsEnabled;
        if (typeof parsed.ttsEnabled === "boolean") this.ttsEnabled = parsed.ttsEnabled;
        if (typeof parsed.volume === "number") this.volume = parsed.volume;
        if (typeof parsed.speechRate === "number") this.speechRate = parsed.speechRate;
      }

      const savedAudio = localStorage.getItem("alaroos_custom_audio_v2");
      if (savedAudio) {
        this.customAudioMap = JSON.parse(savedAudio) || {};
      }
    } catch {
      // ignore
    }

    // Also asynchronously load all audio from IndexedDB
    this.loadFromIndexedDB();
  }

  private async loadFromIndexedDB() {
    try {
      const { getItemFromDB, AUDIO_STORE_PREFIX } = await import("./mediaStorage");
      // Load known audio keys
      const keys = [
        "fx-correct", "fx-wrong", "fx-complete",
        "station-1", "station-1-q1", "station-2", "station-3",
        "station-4", "station-4-quran", "station-5",
        "station-6", "station-6-q1", "station-6-q2",
        "station-7", "station-7-hadith", "station-8",
        "station-9", "station-10", "station-11", "station-11-q1", "station-11-q2", "station-12"
      ];
      for (const k of keys) {
        const item = await getItemFromDB<CustomAudioMeta>(AUDIO_STORE_PREFIX + k);
        if (item) {
          this.customAudioMap[k] = item;
        }
      }
    } catch {
      // ignore
    }

    // Also attempt to load from Neon Cloud database automatically
    try {
      const { neonDb } = await import("./neonDatabase");
      const neonAudios = await neonDb.fetchAllAudios();
      if (neonAudios) {
        Object.assign(this.customAudioMap, neonAudios);
      }
    } catch {
      // ignore
    }
  }

  private initCtx() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return !this.soundEnabled;
  }

  public toggleMute(): boolean {
    this.soundEnabled = !this.soundEnabled;
    if (!this.soundEnabled) {
      this.stopAll();
    }
    this.persist();
    return this.soundEnabled;
  }

  public setSoundEnabled(v: boolean) {
    this.soundEnabled = v;
    if (!v) this.stopAll();
    this.persist();
  }

  public setEffectsEnabled(v: boolean) {
    this.effectsEnabled = v;
    this.persist();
  }

  public setTtsEnabled(v: boolean) {
    this.ttsEnabled = v;
    if (!v) this.stopAll();
    this.persist();
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.currentAudioElement) {
      this.currentAudioElement.volume = this.volume;
    }
    this.persist();
  }

  public getVolume(): number {
    return this.volume;
  }

  public setSpeechRate(r: number) {
    this.speechRate = Math.max(0.5, Math.min(1.5, r));
    this.persist();
  }

  public getSpeechRate(): number {
    return this.speechRate;
  }

  private persist() {
    try {
      localStorage.setItem(
        "alaroos_sound_settings",
        JSON.stringify({
          soundEnabled: this.soundEnabled,
          effectsEnabled: this.effectsEnabled,
          ttsEnabled: this.ttsEnabled,
          volume: this.volume,
          speechRate: this.speechRate,
        })
      );
    } catch {
      // ignore
    }
  }

  // --- Stop All Sounds Immediately ---
  public stopAll() {
    if (this.currentAudioElement) {
      try {
        this.currentAudioElement.pause();
        this.currentAudioElement.currentTime = 0;
        this.currentAudioElement.onended = null;
        this.currentAudioElement.onerror = null;
      } catch {
        // ignore
      }
      this.currentAudioElement = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  public stopSpeech() {
    this.stopAll();
  }

  // --- Custom Audio Storage & Playback ---
  public getCustomAudio(key: string): CustomAudioMeta | undefined {
    return this.customAudioMap[key];
  }

  public getAllCustomAudio(): Record<string, CustomAudioMeta> {
    return { ...this.customAudioMap };
  }

  public saveCustomAudio(key: string, dataUrl: string, name: string, size: number) {
    const meta: CustomAudioMeta = {
      dataUrl,
      name,
      size,
      updatedAt: Date.now(),
    };
    this.customAudioMap[key] = meta;

    // Save to IndexedDB (supports large files up to 50MB+)
    import("./mediaStorage").then(({ setItemInDB, AUDIO_STORE_PREFIX }) => {
      setItemInDB(AUDIO_STORE_PREFIX + key, meta).catch(() => {});
    }).catch(() => {});

    // Automatically save to Neon Cloud Database
    import("./neonDatabase").then(({ neonDb }) => {
      neonDb.saveAudio(key, meta).catch(() => {});
    }).catch(() => {});

    try {
      // Try keeping in localStorage only if size is reasonable (< 1.5MB)
      if (size < 1.5 * 1024 * 1024) {
        localStorage.setItem("alaroos_custom_audio_v2", JSON.stringify(this.customAudioMap));
      }
    } catch {
      // storage limit might occur, IndexedDB has it covered
    }
  }

  public deleteCustomAudio(key: string) {
    delete this.customAudioMap[key];

    import("./mediaStorage").then(({ removeItemFromDB, AUDIO_STORE_PREFIX }) => {
      removeItemFromDB(AUDIO_STORE_PREFIX + key).catch(() => {});
    }).catch(() => {});

    // Delete from Neon Cloud Database
    import("./neonDatabase").then(({ neonDb }) => {
      neonDb.deleteAudio(key).catch(() => {});
    }).catch(() => {});

    try {
      localStorage.setItem("alaroos_custom_audio_v2", JSON.stringify(this.customAudioMap));
    } catch {
      // ignore
    }
  }

  public hasCustomAudio(key: string): boolean {
    return !!this.customAudioMap[key]?.dataUrl;
  }

  public playCustomAudio(key: string, onEnd?: () => void, onErrorFallback?: () => void): boolean {
    if (!this.soundEnabled) return false;
    const meta = this.customAudioMap[key];
    if (!meta || !meta.dataUrl) return false;

    // Immediately stop any other playing audio or speech!
    this.stopAll();

    try {
      const audio = new Audio();
      audio.preload = "auto";
      audio.volume = this.volume;
      this.currentAudioElement = audio;

      let hasFallenBack = false;
      const triggerFallback = () => {
        if (hasFallenBack) return;
        hasFallenBack = true;
        if (this.currentAudioElement === audio) {
          this.currentAudioElement = null;
        }
        if (onErrorFallback) {
          onErrorFallback();
        } else if (onEnd) {
          onEnd();
        }
      };

      audio.onended = () => {
        if (this.currentAudioElement === audio) {
          this.currentAudioElement = null;
        }
        if (onEnd) onEnd();
      };

      audio.onerror = () => {
        triggerFallback();
      };

      audio.src = meta.dataUrl;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          // Playback failed (e.g. Unsupported codec on mobile or autoplay restriction)
          console.warn(`Audio playback failed for ${key}, falling back:`, err);
          triggerFallback();
        });
      }
      return true;
    } catch {
      if (onErrorFallback) onErrorFallback();
      return false;
    }
  }

  public playCustomOrSpeak(key: string, text: string, onEnd?: () => void) {
    if (!this.soundEnabled) return;
    // Stop any previously playing audio or speech first!
    this.stopAll();

    if (this.hasCustomAudio(key)) {
      const played = this.playCustomAudio(
        key,
        onEnd,
        // Fallback to high-quality Speech Synthesis if custom audio fails on student device!
        () => {
          this.speak(text, onEnd);
        }
      );
      if (played) return;
    }
    this.speak(text, onEnd);
  }

  // Import an entire audio package into the app (IndexedDB + memory)
  public async importAudioPackage(sounds: Record<string, CustomAudioMeta>): Promise<number> {
    let count = 0;
    const { setItemInDB, AUDIO_STORE_PREFIX } = await import("./mediaStorage");

    for (const [key, meta] of Object.entries(sounds)) {
      if (meta && meta.dataUrl) {
        this.customAudioMap[key] = meta;
        await setItemInDB(AUDIO_STORE_PREFIX + key, meta);
        count++;
      }
    }

    try {
      // Save small cache in localStorage if possible
      localStorage.setItem("alaroos_custom_audio_v2", JSON.stringify(this.customAudioMap));
    } catch {
      // IndexedDB has the full copy
    }

    return count;
  }

  // Play button click
  public playClick() {
    if (!this.soundEnabled || !this.effectsEnabled) return;
    try {
      const ctx = this.initCtx();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08 * this.volume, ctx.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.07);
    } catch {
      // ignore
    }
  }

  // Correct chime
  public playCorrect() {
    if (!this.soundEnabled || !this.effectsEnabled) return;
    if (this.hasCustomAudio("fx-correct")) {
      this.playCustomAudio("fx-correct");
      return;
    }
    try {
      const ctx = this.initCtx();
      if (!ctx) return;
      const notes = [
        { freq: 523.25, time: 0, dur: 0.18 },
        { freq: 659.25, time: 0.12, dur: 0.18 },
        { freq: 783.99, time: 0.24, dur: 0.35 },
      ];
      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = n.freq;
        const start = ctx.currentTime + n.time;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.18 * this.volume, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + n.dur + 0.05);
      });
    } catch {
      // ignore
    }
  }

  // Wrong buzzer
  public playWrong() {
    if (!this.soundEnabled || !this.effectsEnabled) return;
    if (this.hasCustomAudio("fx-wrong")) {
      this.playCustomAudio("fx-wrong");
      return;
    }
    try {
      const ctx = this.initCtx();
      if (!ctx) return;
      const notes = [
        { freq: 220, time: 0, dur: 0.2 },
        { freq: 174.6, time: 0.18, dur: 0.3 },
      ];
      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.value = n.freq;
        const start = ctx.currentTime + n.time;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.08 * this.volume, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + n.dur + 0.05);
      });
    } catch {
      // ignore
    }
  }

  // Complete fanfare
  public playComplete() {
    if (!this.soundEnabled || !this.effectsEnabled) return;
    if (this.hasCustomAudio("fx-complete")) {
      this.playCustomAudio("fx-complete");
      return;
    }
    try {
      const ctx = this.initCtx();
      if (!ctx) return;
      const notes = [
        { freq: 523.25, time: 0, dur: 0.15 },
        { freq: 659.25, time: 0.12, dur: 0.15 },
        { freq: 783.99, time: 0.24, dur: 0.15 },
        { freq: 1046.5, time: 0.36, dur: 0.4 },
        { freq: 783.99, time: 0.62, dur: 0.12 },
        { freq: 1046.5, time: 0.74, dur: 0.6 },
      ];
      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = n.freq;
        const start = ctx.currentTime + n.time;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.22 * this.volume, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + n.dur + 0.05);
      });
    } catch {
      // ignore
    }
  }

  // Arabic Text-to-Speech
  public speak(text: string, onEnd?: () => void) {
    if (!this.soundEnabled || !this.ttsEnabled) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    
    // Stop any active speech or audio first
    this.stopAll();

    try {
      const cleanText = text.replace(/﴿|﴾|«|»|•/g, " ");
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = "ar-SA";
      utterance.rate = this.speechRate;
      utterance.volume = this.volume;

      const voices = window.speechSynthesis.getVoices();
      const arVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ar"));
      if (arVoice) {
        utterance.voice = arVoice;
      }
      utterance.onend = () => {
        if (onEnd) onEnd();
      };
      utterance.onerror = () => {
        if (onEnd) onEnd();
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      // ignore
    }
  }
}

export const sound = new SoundService();
