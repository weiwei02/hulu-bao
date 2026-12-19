/**
 * Audio & offline Chinese voice-line manager matching GDD V2.1:
 * - Independent BGM and SFX toggles
 * - Automatic 30% BGM ducking during voice-line playback
 */
export class AudioManager {
  bgmEnabled = true;
  sfxEnabled = true;
  voiceEnabled = true;

  private baseBgmVolume = 0.8;
  private currentBgmVolume = 0.8;
  private activeVoiceCount = 0;
  private currentBgmId: string | null = null;

  getBgmVolume(): number {
    return this.bgmEnabled ? this.currentBgmVolume : 0;
  }

  playBgm(bgmId: string): void {
    this.currentBgmId = bgmId;
    this.recomputeDucking();
  }

  getCurrentBgmId(): string | null {
    return this.currentBgmId;
  }

  beginVoiceClip(_voiceId: string): void {
    if (!this.voiceEnabled) return;
    this.activeVoiceCount += 1;
    this.recomputeDucking();
  }

  endVoiceClip(): void {
    this.activeVoiceCount = Math.max(0, this.activeVoiceCount - 1);
    this.recomputeDucking();
  }

  playSfx(_sfxId: string): boolean {
    return this.sfxEnabled;
  }

  private recomputeDucking(): void {
    // Duck BGM to 30% of base volume whenever a voice line is speaking.
    this.currentBgmVolume =
      this.activeVoiceCount > 0 ? this.baseBgmVolume * 0.3 : this.baseBgmVolume;
  }
}
