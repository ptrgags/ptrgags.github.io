import * as Tone from 'tone'
import { BackgroundMusic, type MusicOptions } from './BackgroundMusic.ts'
import { SoundEffects, type SFXOptions } from './SoundEffects.ts'
import { Transport } from './Transport.ts'

export class SoundSystem {
  audio_ready: boolean
  events: EventTarget
  music: BackgroundMusic
  sfx: SoundEffects
  transport: Transport

  constructor() {
    this.audio_ready = false
    this.events = new EventTarget()

    this.transport = new Transport()
    this.music = new BackgroundMusic(this.transport)
    this.sfx = new SoundEffects(this.transport)
  }

  async init() {
    await Tone.start()
    this.transport.init(Tone.getTransport())
    this.audio_ready = true
  }

  // transport ============================================================
  get time_ticks(): number {
    if (!this.audio_ready) {
      return 0
    }

    return this.transport.time_ticks
  }

  // Music ==================================================================
  register_music(id: string, options: MusicOptions) {
    this.music.register(id, options)
  }

  play_music(id: string) {
    if (!this.audio_ready) {
      throw new Error('Audio not yet ready! Did you call init()?')
    }

    this.music.clear()
    this.music.play(id)
  }

  // Sound Effects ===========================================================
  register_sfx(id: string, options: SFXOptions) {
    this.sfx.register(id, options)
  }

  play_sfx(id: string) {
    if (!this.audio_ready) {
      throw new Error('Audio not yet ready! Did you call init()?')
    }

    this.sfx.play(id)
  }

  /**
   * Stop and reset
   */
  stop() {
    this.transport.stop()
    this.transport.jump_to(0)
    this.music.clear()
    this.sfx.clear()
  }
}
