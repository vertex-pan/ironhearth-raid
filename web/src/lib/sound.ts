const MUTE_KEY = "ironhearth_sound_muted";

class TavernAudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === "1";
    } catch {
      this.muted = false;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    try {
      localStorage.setItem(MUTE_KEY, next ? "1" : "0");
    } catch {
      // Ignore storage failures in restricted frames.
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === "undefined") {
      return null;
    }
    if (!this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType,
    gainPeak: number,
    delaySec = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(30, freqEnd),
      now + durationSec
    );

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playHit(crit: boolean): void {
    if (crit) {
      this.tone(240, 68, 0.22, "sawtooth", 0.16);
      this.tone(520, 880, 0.16, "triangle", 0.1, 0.03);
    } else {
      this.tone(190, 64, 0.15, "triangle", 0.13);
    }
  }

  public playSpecial(classId: string): void {
    if (classId === "vanguard") {
      this.tone(140, 42, 0.28, "sawtooth", 0.18);
      this.tone(95, 55, 0.2, "square", 0.08, 0.04);
    } else if (classId === "arcanist") {
      this.tone(330, 660, 0.24, "sine", 0.13);
      this.tone(495, 990, 0.26, "triangle", 0.09, 0.05);
    } else {
      this.tone(620, 210, 0.14, "sawtooth", 0.12);
      this.tone(780, 310, 0.14, "sawtooth", 0.11, 0.07);
    }
  }

  public playBossDefeat(): void {
    this.tone(220, 220, 0.18, "triangle", 0.14, 0);
    this.tone(277, 277, 0.18, "triangle", 0.14, 0.12);
    this.tone(330, 330, 0.22, "triangle", 0.15, 0.24);
    this.tone(440, 440, 0.42, "sawtooth", 0.14, 0.36);
  }

  public playCoin(): void {
    this.tone(880, 1175, 0.12, "sine", 0.11, 0);
    this.tone(1318, 1760, 0.22, "sine", 0.1, 0.09);
  }
}

export const soundFX = new TavernAudioEngine();
